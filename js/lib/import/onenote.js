/**
 * onenote — .one 段文件的尽力提取
 *
 * OneNote 的 .one 是私有二进制格式（段 + 对象 + 修订），没有公开结构，
 * 浏览器里不可能像 OOXML 那样精确解析。这里做的是「无损候选扫描」：
 * 文本在 .one 里以 UTF-16LE 明文存放，扫描可打印区间就能捞出正文，
 * 但拿不到层级、表格与顺序保证。所以输出统一标记 confidence = "low"，
 * 界面必须提示用户核对，不能假装识别成功。
 *
 * 更可靠的做法是让用户在 OneNote 里「导出为 Word」，这也是界面上给的按钮文案。
 */

const NOISE = [
  /^Microsoft\s*(OneNote|Office)/i,
  /^C:\\/i,
  /^https?:\/\/(schemas|www\.w3)/i,
  /^\{[0-9a-f-]{20,}\}$/i,
  /^(Calibri|Arial|Times New Roman|Segoe UI|MS Gothic|宋体|微软雅黑|等线)$/i,
  /^(Normal|Heading\s*\d|Title|正文|标题)$/i,
  /^[\u0000-\u001f]+$/,
];

function acceptable(code) {
  // 换行不并入同一条候选：.one 里换行常是段落边界，并进去会得到一大坨
  if (code === 0x09) return true;
  if (code >= 0x20 && code <= 0x7e) return true;
  if (code >= 0x4e00 && code <= 0x9fff) return true; // CJK 统一表意文字
  if (code >= 0x3000 && code <= 0x303f) return true; // CJK 标点
  if (code >= 0xff01 && code <= 0xff5e) return true; // 全角字符
  if (code >= 0x00a0 && code <= 0x00ff) return true; // 拉丁补充
  return false;
}

/** 一行是否「像正文」：够长、字母/汉字占比够高、不是已知噪声 */
export function looksLikeText(line) {
  const text = String(line || "").trim();
  if (text.length < 6) return false;
  if (NOISE.some((re) => re.test(text))) return false;
  const good = [...text].filter((ch) => /[\u4e00-\u9fffA-Za-z]/.test(ch)).length;
  if (good / text.length < 0.5) return false;
  if ((text.match(/\uFFFD/g) || []).length) return false;
  return true;
}

function scanUtf16(bytes, offset) {
  const found = [];
  let buf = "";
  let start = offset;
  for (let i = offset; i + 1 < bytes.length; i += 2) {
    const code = bytes[i] | (bytes[i + 1] << 8);
    if (acceptable(code)) {
      if (!buf) start = i;
      buf += String.fromCharCode(code);
      continue;
    }
    if (buf) {
      found.push({ at: start, text: buf });
      buf = "";
    }
  }
  if (buf) found.push({ at: start, text: buf });
  return found;
}

/**
 * 提取 .one 文本行。
 * 返回 { title, lines, confidence, stats }，lines 是去重后的候选正文。
 */
export function extractOneNote(bytes, title = "OneNote 笔记") {
  const buf = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  const hits = [...scanUtf16(buf, 0), ...scanUtf16(buf, 1)];
  hits.sort((a, b) => a.at - b.at);

  const seen = new Set();
  const lines = [];
  for (const hit of hits) {
    const text = hit.text.replace(/\s+/g, " ").trim();
    if (!looksLikeText(text)) continue;
    const key = text.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    lines.push(text.length > 300 ? text.slice(0, 300) : text);
    if (lines.length >= 400) break;
  }

  return {
    title,
    lines,
    confidence: lines.length >= 5 ? "low" : "very-low",
    stats: {
      scannedBytes: buf.length,
      candidates: hits.length,
      kept: lines.length,
    },
    warning: "OneNote 为二进制私有格式，仅扫描出明文片段，层级与顺序可能错乱，请逐条核对后再建立计划。",
  };
}
