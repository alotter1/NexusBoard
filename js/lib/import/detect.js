/**
 * detect — 文件类型识别
 *
 * 只看文件名不够：用户常把 .xlsx 改成 .xls，或者反过来。
 * 这里先看魔数（ZIP / OLE / PDF / OneNote 段签名），再用容器里的固定条目二次确认，
 * 最后才用扩展名兜底。
 */
import { readZip } from "./zip.js";

export const KIND_META = {
  docx: { label: "Word 文档", short: "W", tone: "doc", note: "按标题与列表提取章节和任务" },
  xlsx: { label: "Excel 表格", short: "X", tone: "sheet", note: "按表头映射任务、负责人、工时、截止" },
  pptx: { label: "PowerPoint", short: "P", tone: "slide", note: "每页一节，正文条目转为任务" },
  onenote: { label: "OneNote 笔记", short: "O", tone: "note", note: "二进制格式，仅做尽力提取，建议导出为 Word" },
  text: { label: "纯文本 / Markdown", short: "T", tone: "text", note: "按标题、编号与列表切分" },
  doc: { label: "旧版 Word（.doc）", short: "W", tone: "doc", note: "二进制格式，需另存为 .docx" },
  xls: { label: "旧版 Excel（.xls）", short: "X", tone: "sheet", note: "二进制格式，需另存为 .xlsx" },
  ppt: { label: "旧版 PowerPoint（.ppt）", short: "P", tone: "slide", note: "二进制格式，需另存为 .pptx" },
  pdf: { label: "PDF", short: "F", tone: "text", note: "暂不解析，可复制文字粘贴到文本框" },
  unknown: { label: "未识别格式", short: "?", tone: "unknown", note: "仅支持 Word / Excel / PPT / OneNote / 文本" },
};

const OLE_MAGIC = [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1];
const ONE_MAGIC = [0xe4, 0x52, 0x5c, 0x7b, 0x8c, 0xd8, 0xa7, 0x4d];

function startsWith(bytes, magic) {
  if (bytes.length < magic.length) return false;
  return magic.every((b, i) => bytes[i] === b);
}

function ascii(bytes, from, to) {
  return String.fromCharCode(...bytes.subarray(from, Math.min(to, bytes.length)));
}

export function extOf(name) {
  const m = /\.([a-z0-9]+)$/i.exec(String(name || ""));
  return m ? m[1].toLowerCase() : "";
}

/**
 * 识别类型。
 * 返回 { kind, label, note, parseable, confidence, ext, via }
 * confidence 指「识别结果的可靠度」，不是内容质量。
 */
export function detectKind(name, bytes) {
  const ext = extOf(name);
  const meta = (kind, parseable, via) => ({
    kind,
    label: KIND_META[kind].label,
    note: KIND_META[kind].note,
    parseable,
    confidence: "high",
    ext,
    via,
  });

  const head = ascii(bytes, 0, 4);

  // 1) ZIP 容器：Office Open XML 三兄弟
  if (head.startsWith("PK")) {
    let zip = null;
    try {
      zip = readZip(bytes);
    } catch {
      return { ...meta("unknown", false, "zip"), confidence: "low", note: "ZIP 容器损坏，无法读取目录" };
    }
    if (zip.entries.has("word/document.xml")) return meta("docx", true, "zip+word");
    if (zip.entries.has("xl/workbook.xml")) return meta("xlsx", true, "zip+excel");
    if (zip.entries.has("ppt/presentation.xml")) return meta("pptx", true, "zip+ppt");
    return { ...meta("unknown", false, "zip"), confidence: "low", note: "是 ZIP，但不是 Office 文档（可能是压缩包）" };
  }

  // 2) OneNote 段文件（.one）有独立签名；OneNote 包（.onepkg）是 OLE 容器
  if (startsWith(bytes, ONE_MAGIC)) {
    return { ...meta("onenote", true, "onenote-signature"), confidence: "low" };
  }

  // 3) OLE 复合文档：.doc / .xls / .ppt / .one(旧) 全是它，只能靠内部目录名与扩展名区分
  if (startsWith(bytes, OLE_MAGIC)) {
    const probe = ascii(bytes, 0, Math.min(bytes.length, 4096)) + ascii(bytes, 0, Math.min(bytes.length, 65536));
    const looksOne = /OneNote|\.one/i.test(probe) || ext === "one" || ext === "onepkg";
    if (looksOne) return { ...meta("onenote", true, "ole+onenote"), confidence: "low" };
    if (ext === "doc") return meta("doc", false, "ole+ext");
    if (ext === "xls") return meta("xls", false, "ole+ext");
    if (ext === "ppt") return meta("ppt", false, "ole+ext");
    if (/WordDocument/.test(probe)) return meta("doc", false, "ole+wordstream");
    if (/Workbook|Book/.test(probe)) return meta("xls", false, "ole+workbook");
    if (/PowerPoint Document/.test(probe)) return meta("ppt", false, "ole+pptstream");
    return { ...meta("unknown", false, "ole"), confidence: "low", note: "OLE 复合文档，但无法判断具体类型" };
  }

  // 4) PDF 与纯文本
  if (ascii(bytes, 0, 5) === "%PDF-") return meta("pdf", false, "pdf");
  if (ext === "md" || ext === "markdown" || ext === "txt" || ext === "csv") {
    // 纯文本几乎不可能以控制字符开头，出现就说明判错了
    const sample = bytes.subarray(0, 512);
    const binary = Array.from(sample).some((b) => b === 0 || (b < 9));
    if (!binary) return meta("text", true, "text");
  }
  return { ...meta("unknown", false, "fallback"), confidence: "low" };
}

/** 供界面展示的一行摘要，例如「Word 文档 · 按标题提取」 */
export function describeKind(info) {
  return `${info.label}${info.parseable ? "" : "（不可解析）"}`;
}
