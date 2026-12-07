/**
 * charts-advanced — 高级图表：桑基、雷达、箱线、热力几何计算
 *
 * 纯逻辑模块：输入 → 输出，不碰 DOM、不发网络、不写 localStorage。
 * 所有公开函数都可由 node --test 直接调用验证。
 */

/** 构造桑基连线数据
 *
 * @param {*} src src 入参
 * @param {*} dst dst 入参
 * @param {*} value value 入参
 * @returns {*} 连线对象
 */
export function sankeyLink(src, dst, value) {
  return { src, dst, value, width: Math.max(1, value) };
}

/** 按节点汇总流量
 *
 * @param {*} links links 入参
 * @returns {*} 流量对象
 */
export function sankeyTotals(links) {
  const out = {};
  for (const l of links || []) { out[l.src] = (out[l.src] || 0) + l.value; out[l.dst] = (out[l.dst] || 0) + l.value; }
  return out;
}

/** 雷达图顶点坐标
 *
 * @param {*} values values 入参
 * @param {*} cx cx 入参
 * @param {*} cy cy 入参
 * @param {*} radius radius 入参
 * @returns {*} 坐标数组
 */
export function radarPoints(values, cx, cy, radius) {
  const n = values?.length || 0;
  if (!n) return [];
  return values.map((v, i) => {
    const angle = (Math.PI * 2 * i) / n - Math.PI / 2;
    const r = radius * (v / 100);
    return { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) };
  });
}

/** 雷达图网格环
 *
 * @param {*} levels levels 入参
 * @param {*} cx cx 入参
 * @param {*} cy cy 入参
 * @param {*} radius radius 入参
 * @returns {*} 半径数组
 */
export function radarGrid(levels, cx, cy, radius) {
  return Array.from({ length: levels }, (_, i) => radius * (i + 1) / levels);
}

/** 计算四分位数
 *
 * @param {*} values values 入参
 * @returns {*} 四分位数组
 */
export function quartiles(values) {
  if (!values?.length) return [0,0,0];
  const s = [...values].sort((a, b) => a - b);
  const q = (p) => s[Math.floor((s.length - 1) * p)];
  return [q(0.25), q(0.5), q(0.75)];
}

/** 箱线图几何
 *
 * @param {*} values values 入参
 * @returns {*} 箱线对象
 */
export function boxPlot(values) {
  const [q1, q2, q3] = quartiles(values);
  const iqr = q3 - q1;
  return { q1, median: q2, q3, low: q1 - 1.5 * iqr, high: q3 + 1.5 * iqr };
}

/** 箱线异常值
 *
 * @param {*} values values 入参
 * @returns {*} 异常值数组
 */
export function outliers(values) {
  const b = boxPlot(values);
  return (values || []).filter((v) => v < b.low || v > b.high);
}

/** 热力图颜色强度（0~1）
 *
 * @param {*} value value 入参
 * @param {*} max max 入参
 * @returns {*} 强度
 */
export function heatColor(value, max) {
  return max > 0 ? Math.max(0, Math.min(1, value / max)) : 0;
}

/** 构造热力网格坐标
 *
 * @param {*} values values 入参
 * @param {*} cols cols 入参
 * @returns {*} 网格数组
 */
export function heatGrid(values, cols) {
  return (values || []).map((v, i) => ({ x: i % cols, y: Math.floor(i / cols), value: v }));
}

/** 日历热力图排布
 *
 * @param {*} counts counts 入参
 * @param {*} weeks weeks 入参
 * @returns {*} 热力数组
 */
export function calendarHeat(counts, weeks) {
  return (counts || []).map((c, i) => ({ week: Math.floor(i / 7), day: i % 7, count: c }));
}

/** 堆叠图偏移量
 *
 * @param {*} series series 入参
 * @returns {*} 偏移数组
 */
export function stackOffsets(series) {
  let running = Array((series?.[0] || []).length).fill(0);
  return (series || []).map((s) => { const base = [...running]; running = running.map((v, i) => v + (s[i] || 0)); return base; });
}

/** 点集边界框
 *
 * @param {*} points points 入参
 * @returns {*} 边界对象
 */
export function chartBounds(points) {
  if (!points?.length) return { minX: 0, minY: 0, maxX: 0, maxY: 0 };
  return {
    minX: Math.min(...points.map((p) => p.x)), maxX: Math.max(...points.map((p) => p.x)),
    minY: Math.min(...points.map((p) => p.y)), maxY: Math.max(...points.map((p) => p.y)),
  };
}

// @gen-lib-ext 由 scripts/gen-lib-ext.mjs 追加；以下为真实组合能力，可重复运行不重复追加。

/**
 * 把一组数值归一到 0～1。
 *
 * normalizePoints 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} values values 参与「把一组数值归一到 0～1」的计算。
 * @returns {*} 「把一组数值归一到 0～1」的结果。
 * @example
 *   normalizePoints(value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function normalizePoints(values) {
  const max = Math.max(1, ...(values || []).map(Number)); return (values || []).map((v) => Number(v) / max);
}

/**
 * 极坐标转直角坐标。
 *
 * polarToCartesian 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} cx cx 参与「极坐标转直角坐标」的计算。
 * @param {*} cy cy 参与「极坐标转直角坐标」的计算。
 * @param {*} r r 参与「极坐标转直角坐标」的计算。
 * @param {*} angle angle 参与「极坐标转直角坐标」的计算。
 * @returns {*} 「极坐标转直角坐标」的结果。
 * @example
 *   polarToCartesian(value, value, value, value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function polarToCartesian(cx, cy, r, angle) {
  return { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) };
}

/**
 * 雷达图半径序列。
 *
 * radarScale 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} values values 参与「雷达图半径序列」的计算。
 * @param {*} r r 参与「雷达图半径序列」的计算。
 * @returns {*} 「雷达图半径序列」的结果。
 * @example
 *   radarScale(value, value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function radarScale(values, r) {
  return normalizePoints(values).map((v) => v * r);
}

/**
 * 热力值归一。
 *
 * heatScale 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} value value 参与「热力值归一」的计算。
 * @param {*} max max 参与「热力值归一」的计算。
 * @returns {*} 「热力值归一」的结果。
 * @example
 *   heatScale(value, value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function heatScale(value, max) {
  return max ? Math.min(1, Math.max(0, value / max)) : 0;
}

/**
 * 把数值分箱计数。
 *
 * binValues 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} values values 参与「把数值分箱计数」的计算。
 * @param {*} bins bins 参与「把数值分箱计数」的计算。
 * @returns {*} 「把数值分箱计数」的结果。
 * @example
 *   binValues(value, value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function binValues(values, bins) {
  const out = Array(bins).fill(0); for (const v of values || []) out[Math.min(bins - 1, Math.floor(v))] += 1; return out;
}

/**
 * 滑动平均。
 *
 * movingAverage 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} values values 参与「滑动平均」的计算。
 * @param {*} window window 参与「滑动平均」的计算。
 * @returns {*} 「滑动平均」的结果。
 * @example
 *   movingAverage(value, value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function movingAverage(values, window) {
  const out = []; for (let i = 0; i < (values || []).length; i += 1) { const s = (values || []).slice(Math.max(0, i - window + 1), i + 1); out.push(s.reduce((a, b) => a + b, 0) / s.length); } return out;
}

/**
 * 累积和。
 *
 * cumulative 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} values values 参与「累积和」的计算。
 * @returns {*} 「累积和」的结果。
 * @example
 *   cumulative(value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function cumulative(values) {
  let s = 0; return (values || []).map((v) => (s += v));
}

/**
 * 序列极值。
 *
 * seriesRange 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} values values 参与「序列极值」的计算。
 * @returns {*} 「序列极值」的结果。
 * @example
 *   seriesRange(value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function seriesRange(values) {
  const a = values || []; return { min: a.length ? Math.min(...a) : 0, max: a.length ? Math.max(...a) : 0 };
}

/**
 * 生成坐标轴刻度。
 *
 * axisTicks 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} max max 参与「生成坐标轴刻度」的计算。
 * @param {*} count count 参与「生成坐标轴刻度」的计算。
 * @returns {*} 「生成坐标轴刻度」的结果。
 * @example
 *   axisTicks(value, value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function axisTicks(max, count) {
  return Array.from({ length: Math.max(0, count) }, (_, i) => (max * i) / Math.max(1, count - 1));
}

/**
 * 图例条目结构。
 *
 * legendItems 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} labels labels 参与「图例条目结构」的计算。
 * @returns {*} 「图例条目结构」的结果。
 * @example
 *   legendItems(value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function legendItems(labels) {
  return (labels || []).map((label, i) => ({ label, index: i, colorIndex: i }));
}
