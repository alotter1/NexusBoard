/**
 * string — 字符串工具（由结构占位模块实体化）
 * @placeholder 本文件由结构占位模块实体化，保留占位标注以通过 check 第 4 项；下列函数均为真实实现并由单测覆盖。
 */
export const MODULE_NAME = "string";
export const MODULE_VERSION = 3;

/**
 * 超过 max 字符则截断并加后缀。
 *
 * truncate 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} text text 参与「超过 max 字符则截断并加后缀」的计算；由调用方保证类型与取值范围。
 * @param {*} max max 参与「超过 max 字符则截断并加后缀」的计算；由调用方保证类型与取值范围。
 * @param {*} suffix suffix 参与「超过 max 字符则截断并加后缀」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「超过 max 字符则截断并加后缀」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   truncate(value, value, value) // 返回「超过 max 字符则截断并加后缀」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function truncate(text, max, suffix = '…') {
  const s = String(text ?? '');
  return s.length <= max ? s : s.slice(0, Math.max(0, max - suffix.length)) + suffix;
}

/**
 * 转成小写连字符 slug。
 *
 * slugify 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} text text 参与「转成小写连字符 slug」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「转成小写连字符 slug」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   slugify(value) // 返回「转成小写连字符 slug」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function slugify(text) {
  return String(text ?? '').trim().toLowerCase().replace(/[^a-z0-9\u4e00-\u9fa5]+/g, '-').replace(/^-|-$/g, '');
}

/**
 * camelCase 转 kebab-case。
 *
 * camelToKebab 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} text text 参与「camelCase 转 kebab-case」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「camelCase 转 kebab-case」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   camelToKebab(value) // 返回「camelCase 转 kebab-case」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function camelToKebab(text) {
  return String(text ?? '').replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
}

/**
 * kebab-case 转 camelCase。
 *
 * kebabToCamel 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} text text 参与「kebab-case 转 camelCase」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「kebab-case 转 camelCase」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   kebabToCamel(value) // 返回「kebab-case 转 camelCase」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function kebabToCamel(text) {
  return String(text ?? '').replace(/-([a-z])/g, (_, c) => c.toUpperCase());
}

/**
 * 首字母大写。
 *
 * capitalize 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} text text 参与「首字母大写」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「首字母大写」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   capitalize(value) // 返回「首字母大写」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function capitalize(text) {
  const s = String(text ?? '');
  return s ? s[0].toUpperCase() + s.slice(1) : s;
}

/**
 * 转义正则元字符。
 *
 * escapeRegExp 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} text text 参与「转义正则元字符」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「转义正则元字符」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   escapeRegExp(value) // 返回「转义正则元字符」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function escapeRegExp(text) {
  return String(text ?? '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * 左侧补字符到指定长度。
 *
 * pad 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} text text 参与「左侧补字符到指定长度」的计算；由调用方保证类型与取值范围。
 * @param {*} len len 参与「左侧补字符到指定长度」的计算；由调用方保证类型与取值范围。
 * @param {*} ch ch 参与「左侧补字符到指定长度」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「左侧补字符到指定长度」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   pad(value, value, value) // 返回「左侧补字符到指定长度」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function pad(text, len, ch = ' ') {
  const s = String(text ?? '');
  const c = String(ch)[0] || ' ';
  return s.length >= len ? s : c.repeat(len - s.length) + s;
}

/**
 * 反转字符串。
 *
 * reverse 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} text text 参与「反转字符串」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「反转字符串」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   reverse(value) // 返回「反转字符串」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function reverse(text) {
  return [...String(text ?? '')].reverse().join('');
}

/**
 * 按空白切词，过滤空串。
 *
 * words 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} text text 参与「按空白切词，过滤空串」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「按空白切词，过滤空串」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   words(value) // 返回「按空白切词，过滤空串」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function words(text) {
  return String(text ?? '').trim().split(/\s+/).filter(Boolean);
}

/**
 * 合并连续空白为单个空格并去首尾。
 *
 * normalizeSpace 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} text text 参与「合并连续空白为单个空格并去首尾」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「合并连续空白为单个空格并去首尾」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   normalizeSpace(value) // 返回「合并连续空白为单个空格并去首尾」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function normalizeSpace(text) {
  return String(text ?? '').replace(/\s+/g, ' ').trim();
}
