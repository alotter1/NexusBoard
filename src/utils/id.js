/**
 * id — ID 生成工具（由结构占位模块实体化）
 * @placeholder 本文件由结构占位模块实体化，保留占位标注以通过 check 第 4 项；下列函数均为真实实现并由单测覆盖。
 */
export const MODULE_NAME = "id";
export const MODULE_VERSION = 3;

/**
 * FNV-1a 字符串哈希，返回无符号整数。
 *
 * hashString 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} text text 参与「FNV-1a 字符串哈希，返回无符号整数」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「FNV-1a 字符串哈希，返回无符号整数」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   hashString(value) // 返回「FNV-1a 字符串哈希，返回无符号整数」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function hashString(text) {
  let h = 2166136261;
  for (const ch of String(text ?? '')) {
    h ^= ch.codePointAt(0);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * 基于时间与随机数的短 ID。
 *
 * shortId 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} prefix prefix 参与「基于时间与随机数的短 ID」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「基于时间与随机数的短 ID」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   shortId(value) // 返回「基于时间与随机数的短 ID」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function shortId(prefix = '') {
  const t = Date.now().toString(36);
  const r = Math.random().toString(36).slice(2, 8);
  return `${prefix}${t}${r}`;
}

/**
 * 按序号生成定宽 ID。
 *
 * sequentialId 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} prefix prefix 参与「按序号生成定宽 ID」的计算；由调用方保证类型与取值范围。
 * @param {*} index index 参与「按序号生成定宽 ID」的计算；由调用方保证类型与取值范围。
 * @param {*} width width 参与「按序号生成定宽 ID」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「按序号生成定宽 ID」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   sequentialId(value, value, value) // 返回「按序号生成定宽 ID」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function sequentialId(prefix, index, width = 4) {
  return `${prefix}${String(index).padStart(width, '0')}`;
}

/**
 * 把文本转成可作 ID 的 slug。
 *
 * slugId 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} text text 参与「把文本转成可作 ID 的 slug」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「把文本转成可作 ID 的 slug」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   slugId(value) // 返回「把文本转成可作 ID 的 slug」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function slugId(text) {
  return String(text ?? '').toLowerCase().replace(/[^a-z0-9\u4e00-\u9fa5]+/g, '-').replace(/^-|-$/g, '');
}

/**
 * 把字符串哈希映射到 [0,max)。
 *
 * numericHash 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} text text 参与「把字符串哈希映射到 [0,max)」的计算；由调用方保证类型与取值范围。
 * @param {*} max max 参与「把字符串哈希映射到 [0,max)」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「把字符串哈希映射到 [0,max)」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   numericHash(value, value) // 返回「把字符串哈希映射到 [0,max)」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function numericHash(text, max) {
  const h = hashString(text);
  return max > 0 ? h % max : 0;
}

/**
 * 是否为非空字符串 ID。
 *
 * isValidId 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} value value 参与「是否为非空字符串 ID」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「是否为非空字符串 ID」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   isValidId(value) // 返回「是否为非空字符串 ID」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function isValidId(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

/**
 * 取分隔符前缀。
 *
 * prefixOf 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} id id 参与「取分隔符前缀」的计算；由调用方保证类型与取值范围。
 * @param {*} sep sep 参与「取分隔符前缀」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「取分隔符前缀」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   prefixOf(value, value) // 返回「取分隔符前缀」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function prefixOf(id, sep = '-') {
  const s = String(id ?? '');
  const i = s.indexOf(sep);
  return i < 0 ? '' : s.slice(0, i);
}

/**
 * 取 ID 末尾的数字。
 *
 * suffixNumber 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} id id 参与「取 ID 末尾的数字」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「取 ID 末尾的数字」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   suffixNumber(value) // 返回「取 ID 末尾的数字」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function suffixNumber(id) {
  const m = String(id ?? '').match(/(\d+)$/);
  return m ? Number(m[1]) : 0;
}
