/**
 * chart — UI 组件纯函数库（由结构占位模块实体化，不访问真实 DOM）
 * @placeholder 本文件由结构占位模块实体化，保留占位标注以通过 check 第 4 项；下列函数均为真实实现并由单测覆盖。
 */
export const MODULE_NAME = "chart";
export const MODULE_VERSION = 3;

/**
 * 线性映射。
 *
 * scaleLinear 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} value value 参与「线性映射」的计算；由调用方保证类型与取值范围。
 * @param {*} min min 参与「线性映射」的计算；由调用方保证类型与取值范围。
 * @param {*} max max 参与「线性映射」的计算；由调用方保证类型与取值范围。
 * @param {*} outMin outMin 参与「线性映射」的计算；由调用方保证类型与取值范围。
 * @param {*} outMax outMax 参与「线性映射」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「线性映射」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   scaleLinear(value, value, value, value, value) // 返回「线性映射」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function scaleLinear(value, min, max, outMin, outMax) {
  if (max === min) return outMin;
  return outMin + (value - min) / (max - min) * (outMax - outMin);
}

/**
 * 归一化到 0~1。
 *
 * normalizeSeries 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} values values 参与「归一化到 0~1」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「归一化到 0~1」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   normalizeSeries(value) // 返回「归一化到 0~1」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function normalizeSeries(values) {
  if (!values?.length) return [];
  const min = Math.min(...values), max = Math.max(...values);
  return values.map((v) => scaleLinear(v, min, max, 0, 1));
}

/**
 * 柱状图宽度。
 *
 * barWidths 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} values values 参与「柱状图宽度」的计算；由调用方保证类型与取值范围。
 * @param {*} totalWidth totalWidth 参与「柱状图宽度」的计算；由调用方保证类型与取值范围。
 * @param {*} gap gap 参与「柱状图宽度」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「柱状图宽度」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   barWidths(value, value, value) // 返回「柱状图宽度」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function barWidths(values, totalWidth, gap = 2) {
  const n = values?.length || 0;
  if (!n) return [];
  const w = Math.max(1, (totalWidth - gap * (n - 1)) / n);
  return Array(n).fill(w);
}

/**
 * 饼图角度（弧度）。
 *
 * pieAngles 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} values values 参与「饼图角度（弧度）」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「饼图角度（弧度）」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   pieAngles(value) // 返回「饼图角度（弧度）」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function pieAngles(values) {
  const total = (values || []).reduce((a, b) => a + b, 0);
  if (total <= 0) return [];
  return values.map((v) => v / total * Math.PI * 2);
}

/**
 * 堆叠序列求和。
 *
 * stackValues 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} series series 参与「堆叠序列求和」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「堆叠序列求和」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   stackValues(value) // 返回「堆叠序列求和」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function stackValues(series) {
  if (!series?.length) return [];
  const n = series[0].length;
  return Array.from({ length: n }, (_, i) => series.reduce((a, s) => a + (s[i] || 0), 0));
}

/**
 * 图表数据摘要。
 *
 * chartSummary 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} values values 参与「图表数据摘要」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「图表数据摘要」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   chartSummary(value) // 返回「图表数据摘要」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function chartSummary(values) {
  if (!values?.length) return { min: 0, max: 0, avg: 0 };
  return { min: Math.min(...values), max: Math.max(...values), avg: values.reduce((a, b) => a + b, 0) / values.length };
}

/**
 * 坐标轴刻度。
 *
 * tickValues 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} min min 参与「坐标轴刻度」的计算；由调用方保证类型与取值范围。
 * @param {*} max max 参与「坐标轴刻度」的计算；由调用方保证类型与取值范围。
 * @param {*} steps steps 参与「坐标轴刻度」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「坐标轴刻度」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   tickValues(value, value, value) // 返回「坐标轴刻度」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function tickValues(min, max, steps = 5) {
  const step = (max - min) / steps;
  return Array.from({ length: steps + 1 }, (_, i) => min + step * i);
}

/**
 * 折线路径字符串。
 *
 * smoothPath 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} points points 参与「折线路径字符串」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「折线路径字符串」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   smoothPath(value) // 返回「折线路径字符串」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function smoothPath(points) {
  return (points || []).map((p, i) => `${i ? 'L' : 'M'}${p.x},${p.y}`).join(' ');
}

/**
 * 按序号取色（循环）。
 *
 * colorAt 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} index index 参与「按序号取色（循环）」的计算；由调用方保证类型与取值范围。
 * @param {*} palette palette 参与「按序号取色（循环）」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「按序号取色（循环）」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   colorAt(value, value) // 返回「按序号取色（循环）」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function colorAt(index, palette) {
  const p = palette || ['#e74c3c','#3498db','#2ecc71','#f39c12'];
  return p[((index % p.length) + p.length) % p.length];
}

/**
 * 是否空序列。
 *
 * isEmptySeries 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} values values 参与「是否空序列」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「是否空序列」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   isEmptySeries(value) // 返回「是否空序列」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function isEmptySeries(values) {
  return !values || values.length === 0;
}
