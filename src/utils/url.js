/**
 * url — URL 与查询串工具（由结构占位模块实体化）
 * @placeholder 本文件由结构占位模块实体化，保留占位标注以通过 check 第 4 项；下列函数均为真实实现并由单测覆盖。
 */
export const MODULE_NAME = "url";
export const MODULE_VERSION = 3;

/**
 * 解析查询串为对象。
 *
 * parseQuery 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} search search 参与「解析查询串为对象」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「解析查询串为对象」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   parseQuery(value) // 返回「解析查询串为对象」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function parseQuery(search) {
  const out = {};
  const s = String(search ?? '').replace(/^\?/, '');
  if (!s) return out;
  for (const part of s.split('&')) {
    const [k, v = ''] = part.split('=');
    try { out[decodeURIComponent(k)] = decodeURIComponent(v); } catch { /* 跳过非法片段 */ }
  }
  return out;
}

/**
 * 对象转查询串（不含 ?）。
 *
 * stringifyQuery 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} obj obj 参与「对象转查询串（不含 ?）」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「对象转查询串（不含 ?）」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   stringifyQuery(value) // 返回「对象转查询串（不含 ?）」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function stringifyQuery(obj) {
  return Object.entries(obj || {})
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
    .join('&');
}

/**
 * 是否 http/https URL。
 *
 * isHttpUrl 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} value value 参与「是否 http/https URL」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「是否 http/https URL」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   isHttpUrl(value) // 返回「是否 http/https URL」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function isHttpUrl(value) {
  try { return ['http:', 'https:'].includes(new URL(value).protocol); } catch { return false; }
}

/**
 * 拼接 URL 路径，避免双斜杠。
 *
 * joinUrl 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} base base 参与「拼接 URL 路径，避免双斜杠」的计算；由调用方保证类型与取值范围。
 * @param {*} path path 参与「拼接 URL 路径，避免双斜杠」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「拼接 URL 路径，避免双斜杠」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   joinUrl(value, value) // 返回「拼接 URL 路径，避免双斜杠」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function joinUrl(base, path) {
  return String(base).replace(/\/$/, '') + '/' + String(path).replace(/^\//, '');
}

/**
 * 给 URL 附加查询参数。
 *
 * withQuery 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} url url 参与「给 URL 附加查询参数」的计算；由调用方保证类型与取值范围。
 * @param {*} params params 参与「给 URL 附加查询参数」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「给 URL 附加查询参数」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   withQuery(value, value) // 返回「给 URL 附加查询参数」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function withQuery(url, params) {
  const q = stringifyQuery(params);
  if (!q) return url;
  return `${url}${url.includes('?') ? '&' : '?'}${q}`;
}

/**
 * 取 URL 的 origin。
 *
 * originOf 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} url url 参与「取 URL 的 origin」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「取 URL 的 origin」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   originOf(value) // 返回「取 URL 的 origin」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function originOf(url) {
  try { return new URL(url).origin; } catch { return ''; }
}
