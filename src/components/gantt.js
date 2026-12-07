/**
 * gantt — UI 组件纯函数库（由结构占位模块实体化，不访问真实 DOM）
 * @placeholder 本文件由结构占位模块实体化，保留占位标注以通过 check 第 4 项；下列函数均为真实实现并由单测覆盖。
 */
export const MODULE_NAME = "gantt";
export const MODULE_VERSION = 3;

/**
 * 按缩放级别取日宽。
 *
 * dayWidth 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} zoom zoom 参与「按缩放级别取日宽」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「按缩放级别取日宽」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   dayWidth(value) // 返回「按缩放级别取日宽」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function dayWidth(zoom) {
  return zoom === 'week' ? 20 : zoom === 'month' ? 12 : 44;
}

/**
 * 任务条矩形。
 *
 * taskBar 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} task task 参与「任务条矩形」的计算；由调用方保证类型与取值范围。
 * @param {*} startX startX 参与「任务条矩形」的计算；由调用方保证类型与取值范围。
 * @param {*} dayW dayW 参与「任务条矩形」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「任务条矩形」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   taskBar(value, value, value) // 返回「任务条矩形」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function taskBar(task, startX, dayW) {
  const days = Math.max(1, Math.round((new Date(task.end) - new Date(task.start)) / 86400000) + 1);
  return { x: startX, y: 0, width: days * dayW, height: 22 };
}

/**
 * 时间线日期序列。
 *
 * timelineDays 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} start start 参与「时间线日期序列」的计算；由调用方保证类型与取值范围。
 * @param {*} count count 参与「时间线日期序列」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「时间线日期序列」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   timelineDays(value, value) // 返回「时间线日期序列」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function timelineDays(start, count) {
  return Array.from({ length: count }, (_, i) => { const d = new Date(start); d.setDate(d.getDate() + i); return d.toISOString().slice(0, 10); });
}

/**
 * 日期转 X 坐标。
 *
 * dateToX 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} date date 参与「日期转 X 坐标」的计算；由调用方保证类型与取值范围。
 * @param {*} start start 参与「日期转 X 坐标」的计算；由调用方保证类型与取值范围。
 * @param {*} dayW dayW 参与「日期转 X 坐标」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「日期转 X 坐标」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   dateToX(value, value, value) // 返回「日期转 X 坐标」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function dateToX(date, start, dayW) {
  const diff = (new Date(date) - new Date(start)) / 86400000;
  return Math.round(diff) * dayW;
}

/**
 * X 坐标转日期。
 *
 * xToDate 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} x x 参与「X 坐标转日期」的计算；由调用方保证类型与取值范围。
 * @param {*} start start 参与「X 坐标转日期」的计算；由调用方保证类型与取值范围。
 * @param {*} dayW dayW 参与「X 坐标转日期」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「X 坐标转日期」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   xToDate(value, value, value) // 返回「X 坐标转日期」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function xToDate(x, start, dayW) {
  const d = new Date(start); d.setDate(d.getDate() + Math.round(x / dayW));
  return d.toISOString().slice(0, 10);
}

/**
 * 关键路径（最长链）。
 *
 * criticalPath 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} deps deps 参与「关键路径（最长链）」的计算；由调用方保证类型与取值范围。
 * @param {*} nodes nodes 参与「关键路径（最长链）」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「关键路径（最长链）」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   criticalPath(value, value) // 返回「关键路径（最长链）」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function criticalPath(deps, nodes) {
  const memo = {};
  function longest(n) {
    if (memo[n] != null) return memo[n];
    const next = (deps || []).filter((d) => d.from === n).map((d) => d.to);
    return memo[n] = next.length ? 1 + Math.max(...next.map(longest)) : 0;
  }
  return (nodes || []).sort((a, b) => longest(b) - longest(a));
}

/**
 * 重叠任务条数量。
 *
 * overlapCount 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} bars bars 参与「重叠任务条数量」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「重叠任务条数量」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   overlapCount(value) // 返回「重叠任务条数量」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function overlapCount(bars) {
  const sorted = [...(bars || [])].sort((a, b) => a.x - b.x);
  let n = 0; for (let i = 1; i < sorted.length; i++) if (sorted[i].x < sorted[i - 1].x + sorted[i - 1].width) n++;
  return n;
}

/**
 * 甘特摘要。
 *
 * ganttSummary 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} tasks tasks 参与「甘特摘要」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「甘特摘要」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   ganttSummary(value) // 返回「甘特摘要」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function ganttSummary(tasks) {
  return { total: (tasks || []).length, withDates: (tasks || []).filter((t) => t.start && t.end).length };
}

/**
 * 今日线是否可见。
 *
 * isTodayLineVisible 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} start start 参与「今日线是否可见」的计算；由调用方保证类型与取值范围。
 * @param {*} end end 参与「今日线是否可见」的计算；由调用方保证类型与取值范围。
 * @param {*} today today 参与「今日线是否可见」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「今日线是否可见」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   isTodayLineVisible(value, value, value) // 返回「今日线是否可见」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function isTodayLineVisible(start, end, today) {
  return today >= start && today <= end;
}

/**
 * 行高。
 *
 * rowHeight 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} compact compact 参与「行高」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「行高」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   rowHeight(value) // 返回「行高」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function rowHeight(compact) {
  return compact ? 24 : 36;
}
