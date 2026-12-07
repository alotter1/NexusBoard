/**
 * pptx — 每张幻灯片抽「标题 + 正文条目」
 *
 * PPT 的文本都在 <a:p> 段落里，标题靠占位符类型识别（title / ctrTitle）。
 * 没有占位符的幻灯片（常见于手绘版式）退化为「第一段当标题」。
 */
import { decodeXml } from "./docx.js";

function paragraphs(inner) {
  const out = [];
  const pRe = /<a:p\b[^>]*>([\s\S]*?)<\/a:p>|<a:p\s*\/>/g;
  let m;
  while ((m = pRe.exec(inner))) {
    let text = "";
    const tRe = /<a:t(?:\s[^>]*)?>([\s\S]*?)<\/a:t>|<a:br\s*\/>/g;
    let t;
    while ((t = tRe.exec(m[1] || ""))) text += t[1] !== undefined ? decodeXml(t[1]) : "\n";
    const clean = text.replace(/\s+/g, " ").trim();
    if (clean) out.push(clean);
  }
  return out;
}

/** 解析单页 slideN.xml → { title, lines } */
export function parseSlideXml(xml) {
  const shapes = [];
  const spRe = /<p:sp\b[^>]*>([\s\S]*?)<\/p:sp>/g;
  let m;
  while ((m = spRe.exec(xml))) {
    const body = m[1];
    const ph = /<p:ph\b([^>]*)\/?>/.exec(body);
    const type = ph ? (/type="([^"]+)"/.exec(ph[1]) || [])[1] : "";
    shapes.push({ title: type === "title" || type === "ctrTitle", lines: paragraphs(body) });
  }
  const titleShape = shapes.find((s) => s.title && s.lines.length);
  const lines = shapes.filter((s) => s !== titleShape).flatMap((s) => s.lines);
  let title = titleShape ? titleShape.lines[0] : "";
  if (titleShape && titleShape.lines.length > 1) lines.unshift(...titleShape.lines.slice(1));
  if (!title) {
    // 没有标题占位符：把第一段提成标题，并从正文里摘掉，避免标题重复变成任务
    const firstIdx = shapes.findIndex((s) => s.lines.length);
    if (firstIdx >= 0) {
      title = shapes[firstIdx].lines[0];
      lines.unshift(...shapes[firstIdx].lines.slice(1));
      const dup = lines.indexOf(title);
      if (dup >= 0) lines.splice(dup, 1);
    }
  }
  return { title: title.slice(0, 80), lines };
}

/** 从 ppt/slides/slideN.xml 的路径里取页码，用于排序 */
export function slideIndex(path) {
  const m = /slide(\d+)\.xml$/.exec(String(path || ""));
  return m ? Number(m[1]) : 0;
}
