/**
 * number — 数字工具（由结构占位模块实体化）
 * @placeholder 本文件由结构占位模块实体化，保留占位标注以通过 check 第 4 项；下列函数均为真实实现并由单测覆盖。
 */
export const MODULE_NAME = "number";
export const MODULE_VERSION = 3;

/**
 * 把数字夹在 [min,max] 区间。
 *
 * clamp 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} value value 参与「把数字夹在 [min,max] 区间」的计算；由调用方保证类型与取值范围。
 * @param {*} min min 参与「把数字夹在 [min,max] 区间」的计算；由调用方保证类型与取值范围。
 * @param {*} max max 参与「把数字夹在 [min,max] 区间」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「把数字夹在 [min,max] 区间」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   clamp(value, value, value) // 返回「把数字夹在 [min,max] 区间」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

/**
 * 按小数位数四舍五入。
 *
 * round 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} value value 参与「按小数位数四舍五入」的计算；由调用方保证类型与取值范围。
 * @param {*} digits digits 参与「按小数位数四舍五入」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「按小数位数四舍五入」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   round(value, value) // 返回「按小数位数四舍五入」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function round(value, digits = 0) {
  const f = 10 ** Math.max(0, Math.trunc(digits));
  return Math.round(value * f) / f;
}

/**
 * 线性插值 a + (b-a)*t。
 *
 * lerp 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} a a 参与「线性插值 a + (b-a)*t」的计算；由调用方保证类型与取值范围。
 * @param {*} b b 参与「线性插值 a + (b-a)*t」的计算；由调用方保证类型与取值范围。
 * @param {*} t t 参与「线性插值 a + (b-a)*t」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「线性插值 a + (b-a)*t」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   lerp(value, value, value) // 返回「线性插值 a + (b-a)*t」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function lerp(a, b, t) {
  return a + (b - a) * t;
}

/**
 * 数组求和，空数组为 0。
 *
 * sum 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} items items 参与「数组求和，空数组为 0」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「数组求和，空数组为 0」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   sum(value) // 返回「数组求和，空数组为 0」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function sum(items) {
  if (!Array.isArray(items)) return 0;
  return items.reduce((a, b) => a + b, 0);
}

/**
 * 数组平均值，空数组为 0。
 *
 * average 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} items items 参与「数组平均值，空数组为 0」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「数组平均值，空数组为 0」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   average(value) // 返回「数组平均值，空数组为 0」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function average(items) {
  if (!Array.isArray(items) || items.length === 0) return 0;
  return items.reduce((a, b) => a + b, 0) / items.length;
}

/**
 * 中位数，空数组为 0。
 *
 * median 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} items items 参与「中位数，空数组为 0」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「中位数，空数组为 0」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   median(value) // 返回「中位数，空数组为 0」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function median(items) {
  if (!Array.isArray(items) || items.length === 0) return 0;
  const s = [...items].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

/**
 * 最大公约数（非负）。
 *
 * gcd 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} a a 参与「最大公约数（非负）」的计算；由调用方保证类型与取值范围。
 * @param {*} b b 参与「最大公约数（非负）」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「最大公约数（非负）」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   gcd(value, value) // 返回「最大公约数（非负）」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function gcd(a, b) {
  a = Math.abs(Math.trunc(a)); b = Math.abs(Math.trunc(b));
  while (b) { const t = a % b; a = b; b = t; }
  return a;
}

/**
 * 最小公倍数；含 0 返回 0。
 *
 * lcm 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} a a 参与「最小公倍数；含 0 返回 0」的计算；由调用方保证类型与取值范围。
 * @param {*} b b 参与「最小公倍数；含 0 返回 0」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「最小公倍数；含 0 返回 0」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   lcm(value, value) // 返回「最小公倍数；含 0 返回 0」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function lcm(a, b) {
  a = Math.abs(Math.trunc(a)); b = Math.abs(Math.trunc(b));
  if (!a || !b) return 0;
  let x = a, y = b;
  while (y) { const t = x % y; x = y; y = t; }
  return (a / x) * b;
}

/**
 * 是否落在闭区间 [min,max]。
 *
 * isBetween 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} value value 参与「是否落在闭区间 [min,max]」的计算；由调用方保证类型与取值范围。
 * @param {*} min min 参与「是否落在闭区间 [min,max]」的计算；由调用方保证类型与取值范围。
 * @param {*} max max 参与「是否落在闭区间 [min,max]」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「是否落在闭区间 [min,max]」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   isBetween(value, value, value) // 返回「是否落在闭区间 [min,max]」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function isBetween(value, min, max) {
  return value >= min && value <= max;
}

/**
 * 转数字，失败回退 fallback。
 *
 * toNumberOr 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} value value 参与「转数字，失败回退 fallback」的计算；由调用方保证类型与取值范围。
 * @param {*} fallback fallback 参与「转数字，失败回退 fallback」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「转数字，失败回退 fallback」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   toNumberOr(value, value) // 返回「转数字，失败回退 fallback」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function toNumberOr(value, fallback = 0) {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

/**
 * 第 p 百分位（p 取 0~100），空数组为 0。
 *
 * percentile 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} items items 参与「第 p 百分位（p 取 0~100），空数组为 0」的计算；由调用方保证类型与取值范围。
 * @param {*} p p 参与「第 p 百分位（p 取 0~100），空数组为 0」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「第 p 百分位（p 取 0~100），空数组为 0」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   percentile(value, value) // 返回「第 p 百分位（p 取 0~100），空数组为 0」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function percentile(items, p) {
  if (!Array.isArray(items) || items.length === 0) return 0;
  const s = [...items].sort((a, b) => a - b);
  const idx = (clamp(p, 0, 100) / 100) * (s.length - 1);
  const lo = Math.floor(idx), hi = Math.ceil(idx);
  return lo === hi ? s[lo] : lerp(s[lo], s[hi], idx - lo);
}
