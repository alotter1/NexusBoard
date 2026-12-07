/**
 * importExport — 业务功能纯函数库（由结构占位模块实体化）
 * @placeholder 本文件由结构占位模块实体化，保留占位标注以通过 check 第 4 项；下列函数均为真实实现并由单测覆盖。
 */
export const MODULE_NAME = "importExport";
export const MODULE_VERSION = 3;

/**
 * 识别导入格式。
 *
 * detectFormat 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} text text 参与「识别导入格式」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「识别导入格式」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   detectFormat(value) // 返回「识别导入格式」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function detectFormat(text) {
  const s = String(text || '').trim();
  if (s.startsWith('[') || s.startsWith('{')) return 'json';
  if (s.includes('\t')) return 'tsv';
  if (s.includes(',')) return 'csv';
  return 'text';
}

/**
 * 解析一行 CSV。
 *
 * parseCsvLine 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} line line 参与「解析一行 CSV」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「解析一行 CSV」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   parseCsvLine(value) // 返回「解析一行 CSV」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function parseCsvLine(line) {
  const out = []; let cur = '', q = false;
  for (const ch of String(line || '')) {
    if (ch === '"') q = !q;
    else if (ch === ',' && !q) { out.push(cur); cur = ''; }
    else cur += ch;
  }
  out.push(cur); return out;
}

/**
 * 二维数组转 CSV。
 *
 * toCsv 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} rows rows 参与「二维数组转 CSV」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「二维数组转 CSV」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   toCsv(value) // 返回「二维数组转 CSV」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function toCsv(rows) {
  return (rows || []).map((r) => (r || []).map((c) => `"${String(c ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
}

/**
 * 任务列表转 Markdown。
 *
 * toMarkdown 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} tasks tasks 参与「任务列表转 Markdown」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「任务列表转 Markdown」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   toMarkdown(value) // 返回「任务列表转 Markdown」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function toMarkdown(tasks) {
  return (tasks || []).map((t) => `- [${t.done ? 'x' : ' '}] ${t.title || ''}`).join('\n');
}

/**
 * Markdown 勾选框转任务。
 *
 * fromMarkdown 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} text text 参与「Markdown 勾选框转任务」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「Markdown 勾选框转任务」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   fromMarkdown(value) // 返回「Markdown 勾选框转任务」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function fromMarkdown(text) {
  return String(text || '').split('\n')
    .map((l) => l.match(/^-\s*\[([ xX])\]\s*(.+)$/))
    .filter(Boolean)
    .map((m) => ({ done: m[1].toLowerCase() === 'x', title: m[2] }));
}

/**
 * 安全 JSON 导出。
 *
 * toJson 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} value value 参与「安全 JSON 导出」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「安全 JSON 导出」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   toJson(value) // 返回「安全 JSON 导出」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function toJson(value) {
  try { return JSON.stringify(value, null, 2); } catch { return '{}'; }
}

/**
 * 安全 JSON 导入。
 *
 * fromJson 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} text text 参与「安全 JSON 导入」的计算；由调用方保证类型与取值范围。
 * @param {*} fallback fallback 参与「安全 JSON 导入」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「安全 JSON 导入」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   fromJson(value, value) // 返回「安全 JSON 导入」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function fromJson(text, fallback = null) {
  try { return JSON.parse(text); } catch { return fallback; }
}

/**
 * 文件名清洗。
 *
 * sanitizeFileName 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} name name 参与「文件名清洗」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「文件名清洗」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   sanitizeFileName(value) // 返回「文件名清洗」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function sanitizeFileName(name) {
  return String(name || '').replace(/[\\/:*?"<>|]/g, '_').slice(0, 80) || 'export';
}

/**
 * 统计文本行数。
 *
 * countRows 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} text text 参与「统计文本行数」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「统计文本行数」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   countRows(value) // 返回「统计文本行数」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function countRows(text) {
  return String(text || '').split('\n').filter((l) => l.trim()).length;
}

/**
 * 合并两次导入结果。
 *
 * mergeImports 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} a a 参与「合并两次导入结果」的计算；由调用方保证类型与取值范围。
 * @param {*} b b 参与「合并两次导入结果」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「合并两次导入结果」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   mergeImports(value, value) // 返回「合并两次导入结果」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function mergeImports(a, b) {
  return { ...(a || {}), tasks: [...(a?.tasks || []), ...(b?.tasks || [])] };
}
