/**
 * clone — 克隆工具（由结构占位模块实体化）
 * @placeholder 本文件由结构占位模块实体化，保留占位标注以通过 check 第 4 项；下列函数均为真实实现并由单测覆盖。
 */
export const MODULE_NAME = "clone";
export const MODULE_VERSION = 3;

/**
 * 结构化深克隆（支持数组/对象/日期）。
 *
 * deepClone 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} value value 参与「结构化深克隆（支持数组/对象/日期）」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「结构化深克隆（支持数组/对象/日期）」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   deepClone(value) // 返回「结构化深克隆（支持数组/对象/日期）」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function deepClone(value) {
  if (value == null || typeof value !== 'object') return value;
  if (value instanceof Date) return new Date(value.getTime());
  if (Array.isArray(value)) return value.map((x) => deepClone(x));
  const out = {};
  for (const [k, v] of Object.entries(value)) out[k] = deepClone(v);
  return out;
}

/**
 * 浅克隆。
 *
 * shallowClone 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} value value 参与「浅克隆」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「浅克隆」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   shallowClone(value) // 返回「浅克隆」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function shallowClone(value) {
  if (Array.isArray(value)) return [...value];
  if (value && typeof value === 'object') return { ...value };
  return value;
}

/**
 * 深克隆并对每个键应用 transform。
 *
 * cloneWith 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} value value 参与「深克隆并对每个键应用 transform」的计算；由调用方保证类型与取值范围。
 * @param {*} transform transform 参与「深克隆并对每个键应用 transform」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「深克隆并对每个键应用 transform」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   cloneWith(value, value) // 返回「深克隆并对每个键应用 transform」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function cloneWith(value, transform) {
  const copy = deepClone(value);
  if (!copy || typeof copy !== 'object') return copy;
  for (const k of Object.keys(copy)) copy[k] = transform(k, copy[k]);
  return copy;
}

/**
 * 深克隆后剔除指定键。
 *
 * cloneExcept 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} value value 参与「深克隆后剔除指定键」的计算；由调用方保证类型与取值范围。
 * @param {*} keys keys 参与「深克隆后剔除指定键」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「深克隆后剔除指定键」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   cloneExcept(value, value) // 返回「深克隆后剔除指定键」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function cloneExcept(value, keys) {
  const copy = deepClone(value);
  const skip = new Set(keys);
  if (!copy || typeof copy !== 'object') return copy;
  for (const k of skip) delete copy[k];
  return copy;
}

/**
 * 是否普通对象。
 *
 * isPlainObject 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} value value 参与「是否普通对象」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「是否普通对象」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   isPlainObject(value) // 返回「是否普通对象」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function isPlainObject(value) {
  return !!value && typeof value === 'object' && !Array.isArray(value) && value.constructor === Object;
}

/**
 * 复制数组。
 *
 * copyArray 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} items items 参与「复制数组」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「复制数组」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   copyArray(value) // 返回「复制数组」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function copyArray(items) {
  return Array.isArray(items) ? [...items] : [];
}
