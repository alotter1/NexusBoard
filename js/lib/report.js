/**
 * report — 报表模板引擎：占位符替换、表格生成与汇总
 *
 * 纯逻辑模块：输入 → 输出，不碰 DOM、不发网络、不写 localStorage。
 * 所有公开函数都可由 node --test 直接调用验证。
 */

/** 替换 {{var}} 占位符
 *
 * @param {*} template template 入参
 * @param {*} vars vars 入参
 * @returns {*} 字符串
 */
export function renderTemplate(template, vars) {
  return String(template || '').replace(/\{\{\s*(\w+)\s*\}\}/g, (_, k) => String(vars?.[k] ?? ''));
}

/** 提取模板中的占位符
 *
 * @param {*} template template 入参
 * @returns {*} 占位符数组
 */
export function placeholders(template) {
  return [...new Set([...String(template || '').matchAll(/\{\{\s*(\w+)\s*\}\}/g)].map((m) => m[1]))];
}

/** 列出缺失的变量
 *
 * @param {*} template template 入参
 * @param {*} vars vars 入参
 * @returns {*} 变量名数组
 */
export function missingVars(template, vars) {
  return placeholders(template).filter((k) => !(k in (vars || {})));
}

/** 生成 HTML 表格（值转义）
 *
 * @param {*} headers headers 入参
 * @param {*} rows rows 入参
 * @returns {*} HTML 字符串
 * @example 用户输入先转义再输出
 */
export function tableHtml(headers, rows) {
  const esc = (v) => String(v ?? '').replace(/[&<>]/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
  const head = (headers || []).map((h) => `<th>${esc(h)}</th>`).join('');
  const body = (rows || []).map((r) => `<tr>${(headers || []).map((h) => `<td>${esc(r?.[h])}</td>`).join('')}</tr>`).join('');
  return `<table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>`;
}

/** 生成 Markdown 表格
 *
 * @param {*} headers headers 入参
 * @param {*} rows rows 入参
 * @returns {*} Markdown 字符串
 */
export function markdownTable(headers, rows) {
  const h = `| ${(headers || []).join(' | ')} |`;
  const sep = `| ${(headers || []).map(() => '---').join(' | ')} |`;
  const body = (rows || []).map((r) => `| ${(headers || []).map((k) => r?.[k] ?? '').join(' | ')} |`);
  return [h, sep, ...body].join('\n');
}

/** 生成 CSV 报表
 *
 * @param {*} headers headers 入参
 * @param {*} rows rows 入参
 * @returns {*} CSV 字符串
 */
export function csvReport(headers, rows) {
  const cell = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  return [(headers || []).map(cell).join(','), ...(rows || []).map((r) => (headers || []).map((h) => cell(r?.[h])).join(','))].join('\n');
}

/** 列求和
 *
 * @param {*} rows rows 入参
 * @param {*} key key 入参
 * @returns {*} 数值
 */
export function sumColumn(rows, key) {
  return (rows || []).reduce((a, r) => a + (Number(r?.[key]) || 0), 0);
}

/** 按列分组
 *
 * @param {*} rows rows 入参
 * @param {*} key key 入参
 * @returns {*} 分组对象
 */
export function groupRows(rows, key) {
  const out = {};
  for (const r of rows || []) { const k = String(r?.[key] ?? ''); (out[k] ||= []).push(r); }
  return out;
}

/** 交叉表计数
 *
 * @param {*} rows rows 入参
 * @param {*} rowKey rowKey 入参
 * @param {*} colKey colKey 入参
 * @returns {*} 交叉表对象
 */
export function pivotCount(rows, rowKey, colKey) {
  const out = {};
  for (const r of rows || []) {
    const a = String(r?.[rowKey] ?? ''), b = String(r?.[colKey] ?? '');
    (out[a] ||= {})[b] = (out[a][b] || 0) + 1;
  }
  return out;
}

/** 列占比（%）
 *
 * @param {*} rows rows 入参
 * @param {*} key key 入参
 * @param {*} total total 入参
 * @returns {*} 行数组
 */
export function percentColumn(rows, key, total) {
  return (rows || []).map((r) => ({ ...r, percent: total > 0 ? Math.round((Number(r?.[key]) || 0) / total * 100) : 0 }));
}

/** 报表元信息
 *
 * @param {*} title title 入参
 * @param {*} rows rows 入参
 * @returns {*} 元信息对象
 */
export function reportMeta(title, rows) {
  return { title, generatedAt: new Date(0).toISOString(), rowCount: (rows || []).length };
}

/** 模板是否可完整渲染
 *
 * @param {*} template template 入参
 * @param {*} vars vars 入参
 * @returns {*} 布尔值
 */
export function isRenderable(template, vars) {
  return missingVars(template, vars).length === 0;
}

/** 追加数据行
 *
 * @param {*} rows rows 入参
 * @param {*} row row 入参
 * @returns {*} 行数组
 */
export function appendRow(rows, row) {
  return [...(rows || []), row];
}

/** 报表行排序
 *
 * @param {*} rows rows 入参
 * @param {*} key key 入参
 * @param {*} dir dir 入参
 * @returns {*} 行数组
 */
export function sortReportRows(rows, key, dir = 'asc') {
  const s = [...(rows || [])].sort((a, b) => { const x = a?.[key], y = b?.[key]; return x < y ? -1 : x > y ? 1 : 0; });
  return dir === 'desc' ? s.reverse() : s;
}

// @gen-lib-ext 由 scripts/gen-lib-ext.mjs 追加；以下为真实组合能力，可重复运行不重复追加。

/**
 * 转义 HTML 特殊字符。
 *
 * htmlEscape 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} s s 参与「转义 HTML 特殊字符」的计算。
 * @returns {*} 「转义 HTML 特殊字符」的结果。
 * @example
 *   htmlEscape(value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function htmlEscape(s) {
  return String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/**
 * 生成报告标题 Markdown。
 *
 * reportTitle 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} title title 参与「生成报告标题 Markdown」的计算。
 * @param {*} level level 参与「生成报告标题 Markdown」的计算。
 * @returns {*} 「生成报告标题 Markdown」的结果。
 * @example
 *   reportTitle(value, value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function reportTitle(title, level = 1) {
  return "#".repeat(level) + " " + String(title || "报告");
}

/**
 * 统计报告行数。
 *
 * rowCount 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} rows rows 参与「统计报告行数」的计算。
 * @returns {*} 「统计报告行数」的结果。
 * @example
 *   rowCount(value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function rowCount(rows) {
  return (rows || []).length;
}

/**
 * 取一行的列名。
 *
 * columnNames 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} row row 参与「取一行的列名」的计算。
 * @returns {*} 「取一行的列名」的结果。
 * @example
 *   columnNames(value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function columnNames(row) {
  return Object.keys(row || {});
}

/**
 * 截取前 n 行。
 *
 * limitRows 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} rows rows 参与「截取前 n 行」的计算。
 * @param {*} n n 参与「截取前 n 行」的计算。
 * @returns {*} 「截取前 n 行」的结果。
 * @example
 *   limitRows(value, value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function limitRows(rows, n) {
  return (rows || []).slice(0, n);
}

/**
 * 反转行顺序（不改入参）。
 *
 * reverseRows 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} rows rows 参与「反转行顺序（不改入参）」的计算。
 * @returns {*} 「反转行顺序（不改入参）」的结果。
 * @example
 *   reverseRows(value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function reverseRows(rows) {
  return [...(rows || [])].reverse();
}

/**
 * 按谓词过滤行。
 *
 * filterRows 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} rows rows 参与「按谓词过滤行」的计算。
 * @param {*} predicate predicate 参与「按谓词过滤行」的计算。
 * @returns {*} 「按谓词过滤行」的结果。
 * @example
 *   filterRows(value, value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function filterRows(rows, predicate) {
  return (rows || []).filter(predicate);
}

/**
 * 按某列去重。
 *
 * dedupeRows 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} rows rows 参与「按某列去重」的计算。
 * @param {*} key key 参与「按某列去重」的计算。
 * @returns {*} 「按某列去重」的结果。
 * @example
 *   dedupeRows(value, value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function dedupeRows(rows, key) {
  const seen = new Set(); return (rows || []).filter((r) => { const k = r?.[key]; if (seen.has(k)) return false; seen.add(k); return true; });
}

/**
 * 把若干行拼成纯文本。
 *
 * reportToText 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} rows rows 参与「把若干行拼成纯文本」的计算。
 * @returns {*} 「把若干行拼成纯文本」的结果。
 * @example
 *   reportToText(value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function reportToText(rows) {
  return (rows || []).map((r) => Object.values(r || {}).join("\t")).join("\n");
}

/**
 * 是否含某列。
 *
 * hasColumn 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} row row 参与「是否含某列」的计算。
 * @param {*} key key 参与「是否含某列」的计算。
 * @returns {*} 「是否含某列」的结果。
 * @example
 *   hasColumn(value, value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function hasColumn(row, key) {
  return Object.prototype.hasOwnProperty.call(row || {}, key);
}
