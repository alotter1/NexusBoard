/**
 * import/index — 解析调度层
 *
 * 上层只调两个函数：
 *   parseDocument(name, bytes) → 归一化文档模型（含类型、标题、结构块、统计）
 *   buildDraft / mergeDrafts   → 计划草稿
 * 具体格式差异全部封在下面，界面层不需要知道 docx 有 document.xml。
 */
import { readZip, readText } from "./zip.js";
import { detectKind, KIND_META } from "./detect.js";
import { parseDocxXml, docxTitle, decodeXml } from "./docx.js";
import { parseSharedStrings, parseSheetXml, parseWorkbook } from "./xlsx.js";
import { parseSlideXml, slideIndex } from "./pptx.js";
import { extractOneNote } from "./onenote.js";
import { buildDraft, draftCounts } from "./draft.js";

export { buildDraft, draftCounts };
export { KIND_META };

/** 文件选择框的 accept 值：能用的一律列出来，省得用户反复试 */
export const ACCEPT = ".docx,.xlsx,.pptx,.one,.onepkg,.md,.markdown,.txt,.csv";

const decoder = new TextDecoder("utf-8");

function baseName(name) {
  return String(name || "").replace(/\.[^.]+$/, "");
}

/** docProps/core.xml 里的 dc:title 比正文标题更可靠（用户在 Office 里填过） */
async function coreTitle(zip) {
  const xml = await readText(zip, "docProps/core.xml");
  if (!xml) return "";
  const m = /<dc:title>([\s\S]*?)<\/dc:title>/.exec(xml);
  const text = m ? decodeXml(m[1]).trim() : "";
  if (!text || text.length > 80) return "";
  return text;
}

async function parseDocx(zip, name) {
  const xml = await readText(zip, "word/document.xml");
  if (!xml) throw new Error("docx 缺少 word/document.xml，文件可能不完整");
  const { blocks, stats } = parseDocxXml(xml);
  const title = (await coreTitle(zip)) || docxTitle(blocks, baseName(name));
  return { kind: "docx", name, title, blocks, stats };
}

async function parseXlsx(zip, name) {
  const workbook = await readText(zip, "xl/workbook.xml");
  const rels = await readText(zip, "xl/_rels/workbook.xml.rels");
  const shared = parseSharedStrings(await readText(zip, "xl/sharedStrings.xml"));
  let sheets = parseWorkbook(workbook, rels);
  if (!sheets.length) {
    sheets = zip.names
      .filter((n) => /^xl\/worksheets\/sheet\d+\.xml$/.test(n))
      .sort((a, b) => Number(/(\d+)\.xml$/.exec(a)[1]) - Number(/(\d+)\.xml$/.exec(b)[1]))
      .map((path, i) => ({ name: `工作表${i + 1}`, path }));
  }
  const out = [];
  for (const sheet of sheets.slice(0, 8)) {
    let xml = await readText(zip, sheet.path);
    if (!xml) xml = await readText(zip, sheet.path.replace(/^xl\//, ""));
    if (!xml) continue;
    const rows = parseSheetXml(xml, shared);
    if (rows.length) out.push({ name: sheet.name, rows });
  }
  if (!out.length) throw new Error("表格里没有读到任何数据行");
  const stats = {
    sheets: out.length,
    rows: out.reduce((n, s) => n + s.rows.length, 0),
    cells: out.reduce((n, s) => n + s.rows.reduce((m, r) => m + r.length, 0), 0),
  };
  return { kind: "xlsx", name, title: (await coreTitle(zip)) || baseName(name), sheets: out, stats };
}

async function parsePptx(zip, name) {
  const paths = zip.names
    .filter((n) => /^ppt\/slides\/slide\d+\.xml$/.test(n))
    .sort((a, b) => slideIndex(a) - slideIndex(b));
  if (!paths.length) throw new Error("pptx 里没有找到幻灯片");
  const slides = [];
  for (const path of paths.slice(0, 60)) {
    const xml = await readText(zip, path);
    if (!xml) continue;
    const parsed = parseSlideXml(xml);
    slides.push({ index: slideIndex(path), ...parsed });
  }
  const stats = {
    slides: slides.length,
    lines: slides.reduce((n, s) => n + s.lines.length, 0),
  };
  const title = (await coreTitle(zip)) || slides.find((s) => s.title)?.title || baseName(name);
  return { kind: "pptx", name, title, slides, stats };
}

function parseText(bytes, name) {
  const text = decoder.decode(bytes);
  const heading = /^\s*#{1,2}\s+(.+)$/m.exec(text);
  const stats = { lines: text.split(/\r?\n/).length, chars: text.length };
  return { kind: "text", name, title: heading ? heading[1].trim().slice(0, 60) : baseName(name), text, stats };
}

/**
 * 解析一个文件。
 * 返回 { ok, doc } 或 { ok:false, kind, reason }，不抛异常——
 * 批量导入时一个坏文件不该中断整批。
 */
export async function parseDocument(name, bytes) {
  const info = detectKind(name, bytes);
  if (!info.parseable) {
    return {
      ok: false,
      kind: info.kind,
      label: info.label,
      name,
      reason: info.note || "暂不支持该格式",
    };
  }
  try {
    if (info.kind === "onenote") {
      const one = extractOneNote(bytes, baseName(name));
      return { ok: true, doc: { kind: "onenote", name, title: one.title, lines: one.lines, warning: one.warning, stats: one.stats } };
    }
    if (info.kind === "text") return { ok: true, doc: parseText(bytes, name) };
    const zip = readZip(bytes);
    if (info.kind === "docx") return { ok: true, doc: await parseDocx(zip, name) };
    if (info.kind === "xlsx") return { ok: true, doc: await parseXlsx(zip, name) };
    if (info.kind === "pptx") return { ok: true, doc: await parsePptx(zip, name) };
    return { ok: false, kind: info.kind, label: info.label, name, reason: "未支持的类型" };
  } catch (err) {
    return {
      ok: false,
      kind: info.kind,
      label: info.label,
      name,
      reason: err && err.message ? err.message : String(err),
    };
  }
}

/** 多文件草稿合并：阶段重名时加序号，避免看板上出现两个「需求分析」 */
export function mergeDrafts(drafts) {
  const list = (drafts || []).filter(Boolean);
  if (!list.length) return null;
  if (list.length === 1) return list[0];
  const phases = [];
  const names = new Map();
  for (const draft of list) {
    for (const phase of draft.phases) {
      const seen = names.get(phase.name) || 0;
      names.set(phase.name, seen + 1);
      phases.push({
        ...phase,
        name: seen === 0 ? phase.name : `${phase.name}（${seen + 1}）`,
        tasks: phase.tasks.map((t) => ({ ...t, phase: seen === 0 ? phase.name : `${phase.name}（${seen + 1}）` })),
      });
    }
  }
  const tasks = phases.reduce((n, p) => n + p.tasks.length, 0);
  const warnings = [];
  for (const draft of list) for (const w of draft.warnings) if (!warnings.includes(w)) warnings.push(w);
  const rank = { high: 3, medium: 2, low: 1 };
  const confidence = list.reduce((min, d) => (rank[d.confidence] < rank[min] ? d.confidence : min), "high");
  return {
    title: list[0].title,
    kind: list[0].kind,
    fileName: list.map((d) => d.fileName).filter(Boolean).join("、"),
    confidence,
    warnings,
    phases,
    stats: {
      phases: phases.length,
      tasks,
      duplicates: 0,
      mapped: list.reduce(
        (acc, d) => ({
          assignee: acc.assignee + (d.stats?.mapped?.assignee || 0),
          estimate: acc.estimate + (d.stats?.mapped?.estimate || 0),
          due: acc.due + (d.stats?.mapped?.due || 0),
          priority: acc.priority + (d.stats?.mapped?.priority || 0),
        }),
        { assignee: 0, estimate: 0, due: 0, priority: 0 }
      ),
    },
    mergedFrom: list.length,
  };
}

/** 文档模型的规模摘要，用于「识别预览」页面的统计条 */
export function docSummary(doc) {
  if (doc.kind === "docx") return `${doc.stats.headings} 个标题 / ${doc.stats.lists} 条列表 / ${doc.stats.tables} 张表`;
  if (doc.kind === "xlsx") return `${doc.stats.sheets} 张工作表 / ${doc.stats.rows} 行`;
  if (doc.kind === "pptx") return `${doc.stats.slides} 页幻灯片 / ${doc.stats.lines} 条正文`;
  if (doc.kind === "onenote") return `${doc.stats.kept} 段明文片段`;
  return `${doc.stats.lines} 行 / ${doc.stats.chars} 字`;
}
