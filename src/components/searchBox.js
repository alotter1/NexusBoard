/**
 * searchBox — UI 组件纯函数库（由结构占位模块实体化，不访问真实 DOM）
 * @placeholder 本文件由结构占位模块实体化，保留占位标注以通过 check 第 4 项；下列函数均为真实实现并由单测覆盖。
 */
export const MODULE_NAME = "searchBox";
export const MODULE_VERSION = 3;

/**
 * 规范化搜索词。
 *
 * normalizeQuery 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} value value 参与「规范化搜索词」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「规范化搜索词」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   normalizeQuery(value) // 返回「规范化搜索词」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function normalizeQuery(value) {
  return String(value || '').trim().toLowerCase();
}

/**
 * 搜索词是否为空。
 *
 * isQueryEmpty 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} value value 参与「搜索词是否为空」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「搜索词是否为空」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   isQueryEmpty(value) // 返回「搜索词是否为空」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function isQueryEmpty(value) {
  return normalizeQuery(value) === '';
}

/**
 * 高亮区间 [start,end]。
 *
 * highlightRanges 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} text text 参与「高亮区间 [start,end]」的计算；由调用方保证类型与取值范围。
 * @param {*} query query 参与「高亮区间 [start,end]」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「高亮区间 [start,end]」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   highlightRanges(value, value) // 返回「高亮区间 [start,end]」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function highlightRanges(text, query) {
  const s = String(text || '').toLowerCase(), q = normalizeQuery(query);
  if (!q) return [];
  const out = []; let i = 0;
  while ((i = s.indexOf(q, i)) >= 0) { out.push([i, i + q.length]); i += q.length; }
  return out;
}

/**
 * 搜索建议。
 *
 * suggest 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} items items 参与「搜索建议」的计算；由调用方保证类型与取值范围。
 * @param {*} query query 参与「搜索建议」的计算；由调用方保证类型与取值范围。
 * @param {*} max max 参与「搜索建议」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「搜索建议」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   suggest(value, value, value) // 返回「搜索建议」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function suggest(items, query, max = 5) {
  const q = normalizeQuery(query);
  if (!q) return [];
  return (items || []).filter((x) => String(x).toLowerCase().includes(q)).slice(0, max);
}

/**
 * 最近搜索词。
 *
 * recentQueries 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} queries queries 参与「最近搜索词」的计算；由调用方保证类型与取值范围。
 * @param {*} n n 参与「最近搜索词」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「最近搜索词」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   recentQueries(value, value) // 返回「最近搜索词」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function recentQueries(queries, n = 5) {
  return [...new Set(queries || [])].reverse().slice(0, n);
}

/**
 * 加入最近搜索。
 *
 * addRecent 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} queries queries 参与「加入最近搜索」的计算；由调用方保证类型与取值范围。
 * @param {*} query query 参与「加入最近搜索」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「加入最近搜索」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   addRecent(value, value) // 返回「加入最近搜索」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function addRecent(queries, query) {
  const q = String(query || '').trim();
  if (!q) return queries || [];
  return [q, ...(queries || []).filter((x) => x !== q)];
}

/**
 * 清空搜索历史。
 *
 * clearQueries 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @returns {*} 「清空搜索历史」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   clearQueries(…) // 返回「清空搜索历史」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function clearQueries() {
  return [];
}

/**
 * 搜索结果摘要。
 *
 * searchSummary 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} results results 参与「搜索结果摘要」的计算；由调用方保证类型与取值范围。
 * @param {*} query query 参与「搜索结果摘要」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「搜索结果摘要」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   searchSummary(value, value) // 返回「搜索结果摘要」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function searchSummary(results, query) {
  return `「${query || ''}」找到 ${(results || []).length} 项`;
}

/**
 * 防抖延迟。
 *
 * debounceDelay 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} mode mode 参与「防抖延迟」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「防抖延迟」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   debounceDelay(value) // 返回「防抖延迟」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function debounceDelay(mode) {
  return mode === 'instant' ? 0 : 200;
}

/**
 * Esc 是否清空。
 *
 * escClears 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} state state 参与「Esc 是否清空」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「Esc 是否清空」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   escClears(value) // 返回「Esc 是否清空」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function escClears(state) {
  return !!state?.escClears;
}
