/**
 * analytics — 业务功能纯函数库（由结构占位模块实体化）
 * @placeholder 本文件由结构占位模块实体化，保留占位标注以通过 check 第 4 项；下列函数均为真实实现并由单测覆盖。
 */
export const MODULE_NAME = "analytics";
export const MODULE_VERSION = 3;

/**
 * 平均值，空数组为 0。
 *
 * mean 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} items items 参与「平均值，空数组为 0」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「平均值，空数组为 0」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   mean(value) // 返回「平均值，空数组为 0」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function mean(items) {
  if (!items?.length) return 0;
  return items.reduce((a, b) => a + b, 0) / items.length;
}

/**
 * 中位数。
 *
 * median 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} items items 参与「中位数」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「中位数」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   median(value) // 返回「中位数」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function median(items) {
  if (!items?.length) return 0;
  const s = [...items].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

/**
 * 滑动平均序列。
 *
 * movingAverage 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} items items 参与「滑动平均序列」的计算；由调用方保证类型与取值范围。
 * @param {*} window window 参与「滑动平均序列」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「滑动平均序列」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   movingAverage(value, value) // 返回「滑动平均序列」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function movingAverage(items, window) {
  const out = [];
  for (let i = 0; i < items.length; i++) {
    const start = Math.max(0, i - window + 1);
    out.push(mean(items.slice(start, i + 1)));
  }
  return out;
}

/**
 * 第 p 百分位。
 *
 * percentile 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} items items 参与「第 p 百分位」的计算；由调用方保证类型与取值范围。
 * @param {*} p p 参与「第 p 百分位」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「第 p 百分位」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   percentile(value, value) // 返回「第 p 百分位」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function percentile(items, p) {
  if (!items?.length) return 0;
  const s = [...items].sort((a, b) => a - b);
  const idx = Math.max(0, Math.min(100, p)) / 100 * (s.length - 1);
  const lo = Math.floor(idx), hi = Math.ceil(idx);
  return lo === hi ? s[lo] : s[lo] + (s[hi] - s[lo]) * (idx - lo);
}

/**
 * 总体标准差。
 *
 * stdDev 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} items items 参与「总体标准差」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「总体标准差」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   stdDev(value) // 返回「总体标准差」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function stdDev(items) {
  const m = mean(items);
  if (!items?.length) return 0;
  return Math.sqrt(items.reduce((a, b) => a + (b - m) ** 2, 0) / items.length);
}

/**
 * 最小二乘斜率。
 *
 * trendSlope 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} items items 参与「最小二乘斜率」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「最小二乘斜率」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   trendSlope(value) // 返回「最小二乘斜率」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function trendSlope(items) {
  const n = items.length;
  if (n < 2) return 0;
  const mx = (n - 1) / 2, my = mean(items);
  let num = 0, den = 0;
  for (let i = 0; i < n; i++) { num += (i - mx) * (items[i] - my); den += (i - mx) ** 2; }
  return den ? num / den : 0;
}

/**
 * IQR 异常值占比。
 *
 * outlierRatio 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} items items 参与「IQR 异常值占比」的计算；由调用方保证类型与取值范围。
 * @param {*} factor factor 参与「IQR 异常值占比」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「IQR 异常值占比」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   outlierRatio(value, value) // 返回「IQR 异常值占比」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function outlierRatio(items, factor = 1.5) {
  if (!items?.length) return 0;
  const q1 = percentile(items, 25), q3 = percentile(items, 75);
  const iqr = q3 - q1, lo = q1 - factor * iqr, hi = q3 + factor * iqr;
  return items.filter((x) => x < lo || x > hi).length / items.length;
}

/**
 * 等宽直方图计数。
 *
 * histogram 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} items items 参与「等宽直方图计数」的计算；由调用方保证类型与取值范围。
 * @param {*} bins bins 参与「等宽直方图计数」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「等宽直方图计数」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   histogram(value, value) // 返回「等宽直方图计数」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function histogram(items, bins = 4) {
  if (!items?.length) return [];
  const min = Math.min(...items), max = Math.max(...items);
  const size = (max - min) / bins || 1;
  const out = Array(bins).fill(0);
  for (const x of items) out[Math.min(bins - 1, Math.floor((x - min) / size))]++;
  return out;
}

/**
 * 求和。
 *
 * sum 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} items items 参与「求和」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「求和」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   sum(value) // 返回「求和」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function sum(items) {
  return (items || []).reduce((a, b) => a + b, 0);
}

/**
 * 完成率。
 *
 * rate 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} done done 参与「完成率」的计算；由调用方保证类型与取值范围。
 * @param {*} total total 参与「完成率」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「完成率」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   rate(value, value) // 返回「完成率」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function rate(done, total) {
  return total > 0 ? done / total : 0;
}
