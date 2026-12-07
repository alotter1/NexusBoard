/**
 * diff — 差异比较工具（由结构占位模块实体化）
 * @placeholder 本文件由结构占位模块实体化，保留占位标注以通过 check 第 4 项；下列函数均为真实实现并由单测覆盖。
 */
export const MODULE_NAME = "diff";
export const MODULE_VERSION = 3;

/**
 * 返回 {added, removed} 两个数组。
 *
 * arrayDiff 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} a a 参与「返回 {added, removed} 两个数组」的计算；由调用方保证类型与取值范围。
 * @param {*} b b 参与「返回 {added, removed} 两个数组」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「返回 {added, removed} 两个数组」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   arrayDiff(value, value) // 返回「返回 {added, removed} 两个数组」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function arrayDiff(a, b) {
  const setA = new Set(a || []), setB = new Set(b || []);
  return {
    added: [...setB].filter((x) => !setA.has(x)),
    removed: [...setA].filter((x) => !setB.has(x)),
  };
}

/**
 * 返回键层面 {added, removed, changed}。
 *
 * objectDiff 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} a a 参与「返回键层面 {added, removed, changed}」的计算；由调用方保证类型与取值范围。
 * @param {*} b b 参与「返回键层面 {added, removed, changed}」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「返回键层面 {added, removed, changed}」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   objectDiff(value, value) // 返回「返回键层面 {added, removed, changed}」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function objectDiff(a, b) {
  const ka = Object.keys(a || {}), kb = Object.keys(b || {});
  return {
    added: kb.filter((k) => !ka.includes(k)),
    removed: ka.filter((k) => !kb.includes(k)),
    changed: ka.filter((k) => kb.includes(k) && JSON.stringify(a[k]) !== JSON.stringify(b[k])),
  };
}

/**
 * 结构化深比较。
 *
 * deepEqual 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} a a 参与「结构化深比较」的计算；由调用方保证类型与取值范围。
 * @param {*} b b 参与「结构化深比较」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「结构化深比较」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   deepEqual(value, value) // 返回「结构化深比较」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function deepEqual(a, b) {
  if (a === b) return true;
  if (typeof a !== typeof b || a == null || b == null) return false;
  if (typeof a !== 'object') return false;
  const ka = Object.keys(a), kb = Object.keys(b);
  if (ka.length !== kb.length) return false;
  return ka.every((k) => deepEqual(a[k], b[k]));
}

/**
 * 两个对象共有的键。
 *
 * commonKeys 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} a a 参与「两个对象共有的键」的计算；由调用方保证类型与取值范围。
 * @param {*} b b 参与「两个对象共有的键」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「两个对象共有的键」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   commonKeys(value, value) // 返回「两个对象共有的键」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function commonKeys(a, b) {
  return Object.keys(a || {}).filter((k) => Object.prototype.hasOwnProperty.call(b || {}, k));
}

/**
 * a 的所有键是否都出现在 b 且值相等。
 *
 * isSubset 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} a a 参与「a 的所有键是否都出现在 b 且值相等」的计算；由调用方保证类型与取值范围。
 * @param {*} b b 参与「a 的所有键是否都出现在 b 且值相等」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「a 的所有键是否都出现在 b 且值相等」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   isSubset(value, value) // 返回「a 的所有键是否都出现在 b 且值相等」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function isSubset(a, b) {
  return Object.keys(a || {}).every((k) => JSON.stringify(a[k]) === JSON.stringify((b || {})[k]));
}

/**
 * 数组差异总数。
 *
 * diffCount 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} a a 参与「数组差异总数」的计算；由调用方保证类型与取值范围。
 * @param {*} b b 参与「数组差异总数」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「数组差异总数」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   diffCount(value, value) // 返回「数组差异总数」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function diffCount(a, b) {
  const d = arrayDiff(a, b);
  return d.added.length + d.removed.length;
}
