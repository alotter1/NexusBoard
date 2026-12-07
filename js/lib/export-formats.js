/**
 * export-formats — 格式扩展：Markdown、HTML、OPML 的导入导出纯函数
 *
 * 纯逻辑模块：输入 → 输出，不碰 DOM、不发网络、不写 localStorage。
 * 所有公开函数都可由 node --test 直接调用验证。
 */

/** 任务导出为 Markdown 清单
 *
 * @param {*} tasks tasks 入参
 * @returns {*} Markdown 字符串
 */
export function toMarkdown(tasks) {
  return (tasks || []).map((t) => `- [${t.done ? 'x' : ' '}] ${t.title || ''}`).join('\n');
}

/** Markdown 清单导入为任务
 *
 * @param {*} text text 入参
 * @returns {*} 任务数组
 */
export function fromMarkdown(text) {
  return String(text || '').split('\n')
    .map((l) => l.match(/^\s*[-*]\s*\[([ xX])\]\s*(.+)$/))
    .filter(Boolean)
    .map((m, i) => ({ id: `t-${i + 1}`, title: m[2], done: m[1].toLowerCase() === 'x' }));
}

/** 任务导出为 HTML 列表（转义）
 *
 * @param {*} tasks tasks 入参
 * @returns {*} HTML 字符串
 */
export function toHtmlList(tasks) {
  const esc = (v) => String(v ?? '').replace(/[&<>]/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
  return `<ul>${(tasks || []).map((t) => `<li${t.done ? ' data-done="1"' : ''}>${esc(t.title)}</li>`).join('')}</ul>`;
}

/** 导出 OPML 大纲
 *
 * @param {*} feeds feeds 入参
 * @param {*} title title 入参
 * @returns {*} OPML 字符串
 */
export function toOpml(feeds, title = 'NexusBoard') {
  const esc = (v) => String(v ?? '').replace(/[&<>"]/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const body = (feeds || []).map((f) => `  <outline text="${esc(f.title)}" xmlUrl="${esc(f.url || '')}"/>`).join('\n');
  return `<?xml version="1.0"?><opml version="2.0"><head><title>${esc(title)}</title></head><body>\n${body}\n</body></opml>`;
}

/** 解析 OPML 条目
 *
 * @param {*} xml xml 入参
 * @returns {*} 条目数组
 */
export function fromOpml(xml) {
  return [...String(xml || '').matchAll(/<outline\s+([^>]+)\/>/g)].map((m) => {
    const text = (m[1].match(/text="([^"]*)"/) || [])[1] || '';
    const url = (m[1].match(/xmlUrl="([^"]*)"/) || [])[1] || '';
    return { title: text, url };
  });
}

/** 识别导出格式
 *
 * @param {*} text text 入参
 * @returns {*} 格式名
 */
export function detectFormat(text) {
  const s = String(text || '').trim();
  if (s.startsWith('<?xml') || s.includes('<opml')) return 'opml';
  if (s.startsWith('<')) return 'html';
  if (/^\s*[-*]\s*\[/.test(s)) return 'markdown';
  return 'unknown';
}

/** 转义 Markdown 特殊字符
 *
 * @param {*} text text 入参
 * @returns {*} 字符串
 */
export function escapeMarkdown(text) {
  return String(text || '').replace(/([\\`*_{}\[\]()#+\-.!])/g, '\\$1');
}

/** CSV 单元格转义
 *
 * @param {*} value value 入参
 * @returns {*} 字符串
 */
export function csvCell(value) {
  return `"${String(value ?? '').replace(/"/g, '""')}"`;
}

/** 生成导出文件名
 *
 * @param {*} title title 入参
 * @param {*} ext ext 入参
 * @returns {*} 文件名
 */
export function fileName(title, ext) {
  const safe = String(title || 'export').replace(/[\\/:*?"<>|]/g, '_').slice(0, 60);
  return `${safe}.${ext}`;
}

/** 导出摘要
 *
 * @param {*} tasks tasks 入参
 * @returns {*} 摘要对象
 */
export function exportSummary(tasks) {
  return { tasks: (tasks || []).length, done: (tasks || []).filter((t) => t.done).length };
}

// @gen-lib-ext 由 scripts/gen-lib-ext.mjs 追加；以下为真实组合能力，可重复运行不重复追加。

/**
 * 美化 JSON 输出。
 *
 * toJsonPretty 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} value value 参与「美化 JSON 输出」的计算。
 * @returns {*} 「美化 JSON 输出」的结果。
 * @example
 *   toJsonPretty(value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function toJsonPretty(value) {
  return JSON.stringify(value, null, 2);
}

/**
 * 安全解析 JSON。
 *
 * fromJsonSafe 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} text text 参与「安全解析 JSON」的计算。
 * @returns {*} 「安全解析 JSON」的结果。
 * @example
 *   fromJsonSafe(value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function fromJsonSafe(text) {
  try { return JSON.parse(text); } catch { return null; }
}

/**
 * 生成无序列表。
 *
 * toBulletList 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} items items 参与「生成无序列表」的计算。
 * @returns {*} 「生成无序列表」的结果。
 * @example
 *   toBulletList(value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function toBulletList(items) {
  return (items || []).map((i) => "- " + String(i)).join("\n");
}

/**
 * 生成任务勾选列表。
 *
 * toCheckboxList 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} items items 参与「生成任务勾选列表」的计算。
 * @param {*} done done 参与「生成任务勾选列表」的计算。
 * @returns {*} 「生成任务勾选列表」的结果。
 * @example
 *   toCheckboxList(value, value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function toCheckboxList(items, done = []) {
  return (items || []).map((i) => "- [" + (done.includes(i) ? "x" : " ") + "] " + String(i)).join("\n");
}

/**
 * 去掉常见 Markdown 标记。
 *
 * stripMarkdown 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} text text 参与「去掉常见 Markdown 标记」的计算。
 * @returns {*} 「去掉常见 Markdown 标记」的结果。
 * @example
 *   stripMarkdown(value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function stripMarkdown(text) {
  return String(text || "").replace(/[#*_`>]/g, "").trim();
}

/**
 * 统计词数。
 *
 * wordCount 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} text text 参与「统计词数」的计算。
 * @returns {*} 「统计词数」的结果。
 * @example
 *   wordCount(value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function wordCount(text) {
  return String(text || "").trim() ? String(text).trim().split(/\s+/).length : 0;
}

/**
 * 取标题层级。
 *
 * headingLevel 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} line line 参与「取标题层级」的计算。
 * @returns {*} 「取标题层级」的结果。
 * @example
 *   headingLevel(value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function headingLevel(line) {
  const m = String(line || "").match(/^(#+)/); return m ? m[1].length : 0;
}

/**
 * 由标题生成 slug。
 *
 * slugFromTitle 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} title title 参与「由标题生成 slug」的计算。
 * @returns {*} 「由标题生成 slug」的结果。
 * @example
 *   slugFromTitle(value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function slugFromTitle(title) {
  return String(title || "").toLowerCase().trim().replace(/[^\w\u4e00-\u9fa5]+/g, "-").replace(/^-|-$/g, "");
}

/**
 * 生成 YAML front matter。
 *
 * frontMatter 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} meta meta 参与「生成 YAML front matter」的计算。
 * @returns {*} 「生成 YAML front matter」的结果。
 * @example
 *   frontMatter(value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function frontMatter(meta) {
  return "---\n" + Object.entries(meta || {}).map(([k, v]) => k + ": " + String(v)).join("\n") + "\n---";
}

/**
 * 导出格式对应 MIME。
 *
 * mimeForFormat 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} format format 参与「导出格式对应 MIME」的计算。
 * @returns {*} 「导出格式对应 MIME」的结果。
 * @example
 *   mimeForFormat(value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function mimeForFormat(format) {
  return { json: "application/json", markdown: "text/markdown", html: "text/html", opml: "text/x-opml", csv: "text/csv" }[format] || "text/plain";
}
