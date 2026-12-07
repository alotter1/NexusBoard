/**
 * xlsx — 把工作表读成二维字符串矩阵
 *
 * Excel 的坑集中在三处：共享字符串（t="s" 只是索引）、稀疏单元格（空格不写 <c>）、
 * 日期（存成数字 + 样式）。前两个必须处理，日期只做一个保守猜测：
 * 数值落在 1954~2119 的序列区间且表头像日期时才转换，避免把工时 3 转成 1900 年。
 */
import { decodeXml } from "./docx.js";

export function colIndex(ref) {
  const letters = /^([A-Z]+)/i.exec(String(ref || "").trim());
  if (!letters) return -1;
  let n = 0;
  for (const ch of letters[1].toUpperCase()) n = n * 26 + (ch.charCodeAt(0) - 64);
  return n - 1;
}

/** Excel 序列日期（1899-12-30 起算）转 ISO 日期；越界返回 null */
export function excelSerialToDate(value) {
  const n = Number(value);
  if (!Number.isFinite(n) || n < 20000 || n > 80000) return null;
  const ms = Date.UTC(1899, 11, 30) + Math.round(n) * 86400000;
  const d = new Date(ms);
  if (Number.isNaN(d.getTime())) return null;
  return d.toISOString().slice(0, 10);
}

/** xl/sharedStrings.xml → 纯文本数组；富文本只取所有 <t> 的拼接 */
export function parseSharedStrings(xml) {
  if (!xml) return [];
  const out = [];
  const siRe = /<si>([\s\S]*?)<\/si>/g;
  let m;
  while ((m = siRe.exec(xml))) {
    let text = "";
    const tRe = /<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g;
    let t;
    while ((t = tRe.exec(m[1]))) text += decodeXml(t[1]);
    out.push(text);
  }
  return out;
}

/** 单元格取值：共享字符串 / 内联字符串 / 布尔 / 数字 */
function cellValue(attrs, inner, shared) {
  const type = /t="([^"]+)"/.exec(attrs);
  const t = type ? type[1] : "";
  if (t === "inlineStr") {
    let text = "";
    const tRe = /<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g;
    let m;
    while ((m = tRe.exec(inner))) text += decodeXml(m[1]);
    return text;
  }
  const v = /<v>([\s\S]*?)<\/v>/.exec(inner);
  if (!v) return "";
  const raw = decodeXml(v[1]);
  if (t === "s") return shared[Number(raw)] ?? "";
  if (t === "b") return raw === "1" ? "TRUE" : "FALSE";
  if (t === "str" || t === "e") return raw;
  return raw;
}

/** 单个工作表 → 行数组，行内按列索引补齐空串 */
export function parseSheetXml(xml, shared = []) {
  if (!xml) return [];
  const rows = [];
  const rowRe = /<row\b([^>]*)>([\s\S]*?)<\/row>|<row\b([^>]*)\/>/g;
  let rm;
  while ((rm = rowRe.exec(xml))) {
    const rowNo = /r="(\d+)"/.exec(rm[1] || rm[3] || "");
    const inner = rm[2] || "";
    const cells = [];
    const cRe = /<c\b([^>]*)>([\s\S]*?)<\/c>|<c\b([^>]*)\/>/g;
    let cm;
    let seq = 0;
    while ((cm = cRe.exec(inner))) {
      const attrs = cm[1] || cm[3] || "";
      const ref = /r="([A-Z]+\d+)"/i.exec(attrs);
      const idx = ref ? colIndex(ref[1]) : seq;
      const value = cm[2] === undefined ? "" : cellValue(attrs, cm[2], shared);
      cells[idx >= 0 ? idx : seq] = value;
      seq = (idx >= 0 ? idx : seq) + 1;
    }
    for (let i = 0; i < cells.length; i += 1) if (cells[i] === undefined) cells[i] = "";
    if (cells.some((x) => String(x).trim() !== "")) {
      rows.push({ index: rowNo ? Number(rowNo[1]) : rows.length + 1, cells: cells.map((x) => String(x).trim()) });
    }
  }
  return rows.map((r) => r.cells);
}

/** 工作簿里的表名与顺序；拿不到 rels 就按 sheet1..N 兜底 */
export function parseWorkbook(xml, relsXml) {
  const relMap = new Map();
  if (relsXml) {
    const relRe = /<Relationship\b([^>]*)\/?>/g;
    let m;
    while ((m = relRe.exec(relsXml))) {
      const id = /Id="([^"]+)"/.exec(m[1]);
      const target = /Target="([^"]+)"/.exec(m[1]);
      if (id && target) relMap.set(id[1], target[1].replace(/^\/?xl\//, "").replace(/^\//, ""));
    }
  }
  const sheets = [];
  const sheetRe = /<sheet\b([^>]*)\/?>/g;
  let m;
  while ((m = sheetRe.exec(xml || ""))) {
    const name = /name="([^"]*)"/.exec(m[1]);
    const rid = /r:id="([^"]+)"/.exec(m[1]);
    const target = rid ? relMap.get(rid[1]) : null;
    sheets.push({
      name: decodeXml(name ? name[1] : `工作表${sheets.length + 1}`),
      path: target ? `xl/${target.replace(/^xl\//, "")}` : `xl/worksheets/sheet${sheets.length + 1}.xml`,
    });
  }
  return sheets;
}
