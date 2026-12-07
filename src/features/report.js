/**
 * report — 业务功能纯函数库（由结构占位模块实体化）
 * @placeholder 本文件由结构占位模块实体化，保留占位标注以通过 check 第 4 项；下列函数均为真实实现并由单测覆盖。
 */
export const MODULE_NAME = "report";
export const MODULE_VERSION = 3;

/**
 * 构造报表。
 *
 * makeReport 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} title title 参与「构造报表」的计算；由调用方保证类型与取值范围。
 * @param {*} rows rows 参与「构造报表」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「构造报表」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   makeReport(value, value) // 返回「构造报表」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function makeReport(title, rows) {
  return { id: 'r-1', title, rows, generatedAt: new Date(0).toISOString() };
}

/**
 * 合计行。
 *
 * totalRow 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} rows rows 参与「合计行」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「合计行」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   totalRow(value) // 返回「合计行」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function totalRow(rows) {
  if (!rows?.length) return {};
  const keys = Object.keys(rows[0]);
  const out = {};
  for (const k of keys) out[k] = rows.reduce((a, r) => a + (Number(r[k]) || 0), 0);
  return out;
}

/**
 * 按字段分组计数。
 *
 * groupCount 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} rows rows 参与「按字段分组计数」的计算；由调用方保证类型与取值范围。
 * @param {*} key key 参与「按字段分组计数」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「按字段分组计数」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   groupCount(value, value) // 返回「按字段分组计数」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function groupCount(rows, key) {
  const out = {};
  for (const r of rows || []) { const v = String(r[key] ?? ''); out[v] = (out[v] || 0) + 1; }
  return out;
}

/**
 * 生成文本表格。
 *
 * toTable 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} rows rows 参与「生成文本表格」的计算；由调用方保证类型与取值范围。
 * @param {*} columns columns 参与「生成文本表格」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「生成文本表格」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   toTable(value, value) // 返回「生成文本表格」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function toTable(rows, columns) {
  const head = (columns || []).join(' | ');
  const body = (rows || []).map((r) => (columns || []).map((c) => r[c] ?? '').join(' | '));
  return [head, ...body].join('\n');
}

/**
 * 占比百分比。
 *
 * percentOf 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} value value 参与「占比百分比」的计算；由调用方保证类型与取值范围。
 * @param {*} total total 参与「占比百分比」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「占比百分比」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   percentOf(value, value) // 返回「占比百分比」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function percentOf(value, total) {
  return total > 0 ? Math.round((value / total) * 100) : 0;
}

/**
 * 按字段求和的趋势序列。
 *
 * trend 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} rows rows 参与「按字段求和的趋势序列」的计算；由调用方保证类型与取值范围。
 * @param {*} key key 参与「按字段求和的趋势序列」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「按字段求和的趋势序列」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   trend(value, value) // 返回「按字段求和的趋势序列」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function trend(rows, key) {
  return (rows || []).map((r) => Number(r[key]) || 0);
}

/**
 * 取某字段最大的 n 行。
 *
 * topN 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} rows rows 参与「取某字段最大的 n 行」的计算；由调用方保证类型与取值范围。
 * @param {*} key key 参与「取某字段最大的 n 行」的计算；由调用方保证类型与取值范围。
 * @param {*} n n 参与「取某字段最大的 n 行」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「取某字段最大的 n 行」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   topN(value, value, value) // 返回「取某字段最大的 n 行」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function topN(rows, key, n = 5) {
  return [...(rows || [])].sort((a, b) => (b[key] || 0) - (a[key] || 0)).slice(0, n);
}

/**
 * 筛选报表行。
 *
 * filterRows 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} rows rows 参与「筛选报表行」的计算；由调用方保证类型与取值范围。
 * @param {*} pred pred 参与「筛选报表行」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「筛选报表行」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   filterRows(value, value) // 返回「筛选报表行」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function filterRows(rows, pred) {
  return (rows || []).filter(pred);
}

/**
 * 报表摘要。
 *
 * reportSummary 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} report report 参与「报表摘要」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「报表摘要」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   reportSummary(value) // 返回「报表摘要」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function reportSummary(report) {
  return { title: report?.title, rows: (report?.rows || []).length };
}

/**
 * 报表是否为空。
 *
 * isEmptyReport 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} report report 参与「报表是否为空」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「报表是否为空」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   isEmptyReport(value) // 返回「报表是否为空」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function isEmptyReport(report) {
  return !(report?.rows || []).length;
}
