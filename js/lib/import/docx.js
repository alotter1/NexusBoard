/**
 * docx — 从 word/document.xml 抽出「标题 / 段落 / 列表 / 表格」块
 *
 * 不用 DOMParser：Node 单测环境没有它，而且这里只需要按文档顺序取文本，
 * 正则 + 深度计数比引一个 XML 解析器更可控。所有文本都按 XML 实体反转义。
 */

const XML_ENTITIES = { lt: "<", gt: ">", amp: "&", quot: '"', apos: "'" };

export function decodeXml(text) {
  return String(text || "")
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number(dec)))
    .replace(/&([a-z]+);/gi, (m, name) => XML_ENTITIES[name.toLowerCase()] ?? m);
}

/** 段落内所有文本片段；<w:tab/> 空格，<w:br/> 换行 */
function paragraphText(inner) {
  const re = /<w:t(?:\s[^>]*)?>([\s\S]*?)<\/w:t>|<w:tab\s*\/>|<w:br\s*\/>/g;
  let out = "";
  let m;
  while ((m = re.exec(inner))) {
    if (m[1] !== undefined) out += decodeXml(m[1]);
    else if (m[0].startsWith("<w:tab")) out += " ";
    else out += "\n";
  }
  return out;
}

/** 把表格整段抠出来换成占位符，剩下的才能安全地按段落切分 */
function cutTables(xml) {
  const parts = [];
  const tables = [];
  let cursor = 0;
  while (cursor < xml.length) {
    const m = /<w:tbl\b/.exec(xml.slice(cursor));
    if (!m) {
      parts.push(xml.slice(cursor));
      break;
    }
    const start = cursor + m.index;
    parts.push(xml.slice(cursor, start));
    const re = /<w:tbl\b|<\/w:tbl>/g;
    re.lastIndex = start;
    let depth = 0;
    let end = -1;
    let tag;
    while ((tag = re.exec(xml))) {
      if (tag[0] === "</w:tbl>") {
        depth -= 1;
        if (depth === 0) {
          end = re.lastIndex;
          break;
        }
      } else depth += 1;
    }
    if (end < 0) {
      // 表格没有闭合：按文档损坏处理，剩余内容当普通段落
      parts.push("");
      cursor = xml.length;
      break;
    }
    const chunk = xml.slice(start, end);
    parts.push(`\u0000TABLE${tables.length}\u0000`);
    tables.push(chunk);
    cursor = end;
  }
  return { flat: parts.join(""), tables };
}

function parseTableRows(chunk) {
  const rows = [];
  const rowRe = /<w:tr\b[^>]*>([\s\S]*?)<\/w:tr>/g;
  let m;
  while ((m = rowRe.exec(chunk))) {
    const cells = [];
    const cellRe = /<w:tc\b[^>]*>([\s\S]*?)<\/w:tc>/g;
    let c;
    while ((c = cellRe.exec(m[1]))) {
      const pieces = [];
      const pRe = /<w:p\b[^>]*>([\s\S]*?)<\/w:p>/g;
      let p;
      while ((p = pRe.exec(c[1]))) pieces.push(paragraphText(p[1]));
      cells.push(pieces.join(" ").trim());
    }
    if (cells.some((x) => x)) rows.push(cells);
  }
  return rows;
}

function headingLevel(inner) {
  const style = /<w:pStyle\s+w:val="([^"]+)"/.exec(inner);
  if (style) {
    const v = style[1];
    if (/^(Title|标题)$/i.test(v)) return 0;
    const h = /^(?:Heading|标题)(\d)$/i.exec(v);
    if (h) return Number(h[1]);
  }
  const outline = /<w:outlineLvl\s+w:val="(\d)"/.exec(inner);
  if (outline) return Number(outline[1]) + 1;
  return 0;
}

/** 解析 document.xml，返回 { blocks, stats } */
export function parseDocxXml(xml) {
  const { flat, tables } = cutTables(xml);
  const blocks = [];
  const paraRe = /<w:p\b[^>]*>([\s\S]*?)<\/w:p>|<w:p\s*\/>/g;

  // 表格占位符可能出现在段落之外，所以先按占位符切开，再逐段解析段落，
  // 这样块顺序与文档顺序一致
  const segments = flat.split(/\u0000TABLE(\d+)\u0000/);
  segments.forEach((chunk, s) => {
    if (s % 2 === 1) {
      const rows = parseTableRows(tables[Number(chunk)] || "");
      if (rows.length) blocks.push({ type: "table", rows });
      return;
    }
    paraRe.lastIndex = 0;
    let m;
    while ((m = paraRe.exec(chunk))) {
      const inner = m[1] || "";
      const raw = paragraphText(inner).trim();
      if (!raw) continue;
      const level = headingLevel(inner);
      if (level > 0 || (level === 0 && /<w:pStyle\s+w:val="(?:Title|标题)"/i.test(inner))) {
        blocks.push({ type: "heading", level, text: raw });
        continue;
      }
      if (/<w:numPr>/.test(inner)) {
        const ilvl = /<w:ilvl\s+w:val="(\d)"/.exec(inner);
        const numId = /<w:numId\s+w:val="(\d+)"/.exec(inner);
        blocks.push({
          type: "list",
          level: ilvl ? Number(ilvl[1]) : 0,
          ordered: !!(numId && numId[1] !== "0"),
          text: raw,
        });
        continue;
      }
      blocks.push({ type: "para", text: raw });
    }
  });

  const stats = {
    headings: blocks.filter((b) => b.type === "heading").length,
    paragraphs: blocks.filter((b) => b.type === "para").length,
    lists: blocks.filter((b) => b.type === "list").length,
    tables: blocks.filter((b) => b.type === "table").length,
    chars: blocks.reduce((n, b) => n + (b.text ? b.text.length : 0), 0),
  };
  return { blocks, stats };
}

/** 文档标题：优先 Title 样式，其次第一个一级标题，最后第一个非空段落 */
export function docxTitle(blocks, fallback = "") {
  const title = blocks.find((b) => b.type === "heading" && b.level === 0);
  if (title) return title.text.slice(0, 60);
  const h1 = blocks.find((b) => b.type === "heading" && b.level === 1);
  if (h1) return h1.text.slice(0, 60);
  const p = blocks.find((b) => b.text && b.text.length <= 40);
  return p ? p.text : fallback;
}
