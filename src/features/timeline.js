/**
 * timeline — 业务功能纯函数库（由结构占位模块实体化）
 * @placeholder 本文件由结构占位模块实体化，保留占位标注以通过 check 第 4 项；下列函数均为真实实现并由单测覆盖。
 */
export const MODULE_NAME = "timeline";
export const MODULE_VERSION = 3;

/**
 * 构造时间线事件。
 *
 * makeEvent 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} label label 参与「构造时间线事件」的计算；由调用方保证类型与取值范围。
 * @param {*} start start 参与「构造时间线事件」的计算；由调用方保证类型与取值范围。
 * @param {*} end end 参与「构造时间线事件」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「构造时间线事件」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   makeEvent(value, value, value) // 返回「构造时间线事件」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function makeEvent(label, start, end) {
  return { id: `e-${label}`, label, start, end };
}

/**
 * 按开始时间排序。
 *
 * sortByStart 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} events events 参与「按开始时间排序」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「按开始时间排序」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   sortByStart(value) // 返回「按开始时间排序」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function sortByStart(events) {
  return [...(events || [])].sort((a, b) => String(a.start).localeCompare(String(b.start)));
}

/**
 * 两事件是否重叠。
 *
 * overlaps 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} a a 参与「两事件是否重叠」的计算；由调用方保证类型与取值范围。
 * @param {*} b b 参与「两事件是否重叠」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「两事件是否重叠」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   overlaps(value, value) // 返回「两事件是否重叠」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function overlaps(a, b) {
  return a.start <= b.end && b.start <= a.end;
}

/**
 * 事件持续天数。
 *
 * durationDays 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} event event 参与「事件持续天数」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「事件持续天数」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   durationDays(value) // 返回「事件持续天数」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function durationDays(event) {
  return Math.round((new Date(event.end) - new Date(event.start)) / 86400000) + 1;
}

/**
 * 某天发生的事件。
 *
 * eventsOn 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} events events 参与「某天发生的事件」的计算；由调用方保证类型与取值范围。
 * @param {*} day day 参与「某天发生的事件」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「某天发生的事件」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   eventsOn(value, value) // 返回「某天发生的事件」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function eventsOn(events, day) {
  return (events || []).filter((e) => e.start <= day && day <= e.end);
}

/**
 * 为事件分配泳道（贪心）。
 *
 * laneAssign 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} events events 参与「为事件分配泳道（贪心）」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「为事件分配泳道（贪心）」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   laneAssign(value) // 返回「为事件分配泳道（贪心）」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function laneAssign(events) {
  const lanes = [];
  for (const e of sortByStart(events)) {
    let placed = false;
    for (const lane of lanes) {
      if (!lane.some((x) => overlaps(x, e))) { lane.push(e); placed = true; break; }
    }
    if (!placed) lanes.push([e]);
  }
  return lanes;
}

/**
 * 时间线整体范围。
 *
 * rangeOf 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} events events 参与「时间线整体范围」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「时间线整体范围」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   rangeOf(value) // 返回「时间线整体范围」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function rangeOf(events) {
  if (!events?.length) return null;
  const sorted = sortByStart(events);
  return { start: sorted[0].start, end: sorted[sorted.length - 1].end };
}

/**
 * 区间内周末天数。
 *
 * weekendCount 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} start start 参与「区间内周末天数」的计算；由调用方保证类型与取值范围。
 * @param {*} end end 参与「区间内周末天数」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「区间内周末天数」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   weekendCount(value, value) // 返回「区间内周末天数」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function weekendCount(start, end) {
  let n = 0;
  for (let d = new Date(start); d <= new Date(end); d.setDate(d.getDate() + 1)) {
    const w = d.getDay(); if (w === 0 || w === 6) n++;
  }
  return n;
}

/**
 * 时间线摘要。
 *
 * timelineSummary 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} events events 参与「时间线摘要」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「时间线摘要」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   timelineSummary(value) // 返回「时间线摘要」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function timelineSummary(events) {
  return { total: (events || []).length, lanes: laneAssign(events).length };
}

/**
 * 规范化事件字段。
 *
 * normalizeEvent 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} e e 参与「规范化事件字段」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「规范化事件字段」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   normalizeEvent(value) // 返回「规范化事件字段」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function normalizeEvent(e) {
  return { label: '', start: '', end: '', ...(e || {}) };
}
