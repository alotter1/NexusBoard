/**
 * gantt-baseline — 甘特基线：计划快照、偏差计算与资源直方图
 *
 * 纯逻辑模块：输入 → 输出，不碰 DOM、不发网络、不写 localStorage。
 * 所有公开函数都可由 node --test 直接调用验证。
 */

/** 冻结当前任务为基线
 *
 * @param {*} tasks tasks 入参
 * @param {*} label label 入参
 * @returns {*} 基线对象
 */
export function makeBaseline(tasks, label) {
  return { label, createdAt: new Date(0).toISOString(), tasks: (tasks || []).map((t) => ({ id: t.id, start: t.start, end: t.end })) };
}

/** 取某任务基线
 *
 * @param {*} baseline baseline 入参
 * @param {*} taskId taskId 入参
 * @returns {*} 基线任务
 */
export function baselineOf(baseline, taskId) {
  return (baseline?.tasks || []).find((t) => t.id === taskId) || null;
}

/** 日期偏差天数（正=延后）
 *
 * @param {*} baselineTask baselineTask 入参
 * @param {*} task task 入参
 * @returns {*} 天数
 */
export function dateShift(baselineTask, task) {
  if (!baselineTask || !task) return 0;
  return Math.round((new Date(task.start) - new Date(baselineTask.start)) / 86400000);
}

/** 是否延期
 *
 * @param {*} baselineTask baselineTask 入参
 * @param {*} task task 入参
 * @returns {*} 布尔值
 */
export function isDelayed(baselineTask, task) {
  return dateShift(baselineTask, task) > 0;
}

/** 全部任务偏差
 *
 * @param {*} baseline baseline 入参
 * @param {*} tasks tasks 入参
 * @returns {*} 偏差数组
 */
export function deviations(baseline, tasks) {
  return (baseline?.tasks || []).map((b) => {
    const cur = (tasks || []).find((t) => t.id === b.id);
    return { id: b.id, shift: dateShift(b, cur) };
  });
}

/** 延期任务数
 *
 * @param {*} baseline baseline 入参
 * @param {*} tasks tasks 入参
 * @returns {*} 数量
 */
export function delayCount(baseline, tasks) {
  return deviations(baseline, tasks).filter((d) => d.shift > 0).length;
}

/** 资源直方图（按开始日分桶）
 *
 * @param {*} tasks tasks 入参
 * @param {*} bucket bucket 入参
 * @returns {*} 直方图对象
 */
export function histogram(tasks, bucket = 10) {
  const out = {};
  for (const t of tasks || []) { const day = String(t.start || '').slice(0, 10); out[day] = (out[day] || 0) + (t.hours || 0); }
  return out;
}

/** 负载最高日
 *
 * @param {*} hist hist 入参
 * @returns {*} 日期字符串
 */
export function peakDay(hist) {
  const entries = Object.entries(hist || {});
  if (!entries.length) return null;
  return entries.reduce((m, e) => e[1] > m[1] ? e : m)[0];
}

/** 基线摘要
 *
 * @param {*} baseline baseline 入参
 * @param {*} tasks tasks 入参
 * @returns {*} 摘要对象
 */
export function baselineSummary(baseline, tasks) {
  const devs = deviations(baseline, tasks);
  return { tasks: devs.length, delayed: devs.filter((d) => d.shift > 0).length, avgShift: devs.length ? devs.reduce((a, d) => a + d.shift, 0) / devs.length : 0 };
}

/** 两份基线差异任务数
 *
 * @param {*} a a 入参
 * @param {*} b b 入参
 * @returns {*} 数量
 */
export function compareBaselines(a, b) {
  const ids = new Set([...(a?.tasks || []).map((t) => t.id), ...(b?.tasks || []).map((t) => t.id)]);
  let diff = 0;
  for (const id of ids) { const ta = baselineOf(a, id), tb = baselineOf(b, id); if (!ta || !tb || ta.start !== tb.start || ta.end !== tb.end) diff++; }
  return diff;
}

// @gen-lib-ext 由 scripts/gen-lib-ext.mjs 追加；以下为真实组合能力，可重复运行不重复追加。

/**
 * 按 id 取任务。
 *
 * taskById 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} tasks tasks 参与「按 id 取任务」的计算。
 * @param {*} id id 参与「按 id 取任务」的计算。
 * @returns {*} 「按 id 取任务」的结果。
 * @example
 *   taskById(value, value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function taskById(tasks, id) {
  return (tasks || []).find((t) => t.id === id) || null;
}

/**
 * 基线任务数。
 *
 * baselineCount 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} baseline baseline 参与「基线任务数」的计算。
 * @returns {*} 「基线任务数」的结果。
 * @example
 *   baselineCount(value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function baselineCount(baseline) {
  return (baseline?.tasks || []).length;
}

/**
 * 平均偏差天数。
 *
 * avgShift 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} baseline baseline 参与「平均偏差天数」的计算。
 * @param {*} tasks tasks 参与「平均偏差天数」的计算。
 * @returns {*} 「平均偏差天数」的结果。
 * @example
 *   avgShift(value, value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function avgShift(baseline, tasks) {
  const d = deviations(baseline, tasks); return d.length ? d.reduce((a, x) => a + x.shift, 0) / d.length : 0;
}

/**
 * 最大偏差天数。
 *
 * maxShift 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} baseline baseline 参与「最大偏差天数」的计算。
 * @param {*} tasks tasks 参与「最大偏差天数」的计算。
 * @returns {*} 「最大偏差天数」的结果。
 * @example
 *   maxShift(value, value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function maxShift(baseline, tasks) {
  const d = deviations(baseline, tasks); return d.length ? Math.max(...d.map((x) => x.shift)) : 0;
}

/**
 * 按期任务数。
 *
 * onTimeCount 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} baseline baseline 参与「按期任务数」的计算。
 * @param {*} tasks tasks 参与「按期任务数」的计算。
 * @returns {*} 「按期任务数」的结果。
 * @example
 *   onTimeCount(value, value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function onTimeCount(baseline, tasks) {
  return deviations(baseline, tasks).filter((d) => d.shift === 0).length;
}

/**
 * 提前任务数。
 *
 * earlyCount 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} baseline baseline 参与「提前任务数」的计算。
 * @param {*} tasks tasks 参与「提前任务数」的计算。
 * @returns {*} 「提前任务数」的结果。
 * @example
 *   earlyCount(value, value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function earlyCount(baseline, tasks) {
  return deviations(baseline, tasks).filter((d) => d.shift < 0).length;
}

/**
 * 基线显示名。
 *
 * baselineLabel 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} name name 参与「基线显示名」的计算。
 * @returns {*} 「基线显示名」的结果。
 * @example
 *   baselineLabel(value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function baselineLabel(name) {
  return String(name || "未命名基线");
}

/**
 * 由偏差判定状态。
 *
 * taskStatus 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} shift shift 参与「由偏差判定状态」的计算。
 * @returns {*} 「由偏差判定状态」的结果。
 * @example
 *   taskStatus(value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function taskStatus(shift) {
  return shift > 0 ? "delayed" : shift < 0 ? "early" : "onTime";
}

/**
 * 偏差分布。
 *
 * shiftHistogram 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} baseline baseline 参与「偏差分布」的计算。
 * @param {*} tasks tasks 参与「偏差分布」的计算。
 * @returns {*} 「偏差分布」的结果。
 * @example
 *   shiftHistogram(value, value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function shiftHistogram(baseline, tasks) {
  const out = {}; for (const d of deviations(baseline, tasks)) out[d.shift] = (out[d.shift] || 0) + 1; return out;
}

/**
 * 基线健康摘要。
 *
 * baselineHealth 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} baseline baseline 参与「基线健康摘要」的计算。
 * @param {*} tasks tasks 参与「基线健康摘要」的计算。
 * @returns {*} 「基线健康摘要」的结果。
 * @example
 *   baselineHealth(value, value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function baselineHealth(baseline, tasks) {
  const d = deviations(baseline, tasks); return { total: d.length, delayed: d.filter((x) => x.shift > 0).length, onTime: d.filter((x) => x.shift === 0).length };
}
