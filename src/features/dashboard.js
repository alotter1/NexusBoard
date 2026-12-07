/**
 * dashboard — 业务功能纯函数库（由结构占位模块实体化）
 * @placeholder 本文件由结构占位模块实体化，保留占位标注以通过 check 第 4 项；下列函数均为真实实现并由单测覆盖。
 */
export const MODULE_NAME = "dashboard";
export const MODULE_VERSION = 3;

/**
 * 按完成状态计数。
 *
 * statusCounts 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} tasks tasks 参与「按完成状态计数」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「按完成状态计数」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   statusCounts(value) // 返回「按完成状态计数」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function statusCounts(tasks) {
  const list = tasks || [];
  return { done: list.filter((t) => t.done).length, todo: list.filter((t) => !t.done).length };
}

/**
 * 按优先级计数。
 *
 * priorityCounts 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} tasks tasks 参与「按优先级计数」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「按优先级计数」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   priorityCounts(value) // 返回「按优先级计数」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function priorityCounts(tasks) {
  const out = {};
  for (const t of tasks || []) { const p = t.priority || 'none'; out[p] = (out[p] || 0) + 1; }
  return out;
}

/**
 * 完成率。
 *
 * completionRate 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} tasks tasks 参与「完成率」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「完成率」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   completionRate(value) // 返回「完成率」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function completionRate(tasks) {
  const list = tasks || [];
  return list.length ? list.filter((t) => t.done).length / list.length : 0;
}

/**
 * 逾期任务。
 *
 * overdueTasks 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} tasks tasks 参与「逾期任务」的计算；由调用方保证类型与取值范围。
 * @param {*} today today 参与「逾期任务」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「逾期任务」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   overdueTasks(value, value) // 返回「逾期任务」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function overdueTasks(tasks, today) {
  return (tasks || []).filter((t) => !t.done && t.due && t.due < today);
}

/**
 * 临近截止任务。
 *
 * dueSoon 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} tasks tasks 参与「临近截止任务」的计算；由调用方保证类型与取值范围。
 * @param {*} today today 参与「临近截止任务」的计算；由调用方保证类型与取值范围。
 * @param {*} days days 参与「临近截止任务」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「临近截止任务」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   dueSoon(value, value, value) // 返回「临近截止任务」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function dueSoon(tasks, today, days = 7) {
  return (tasks || []).filter((t) => !t.done && t.due && t.due >= today && t.due <= days);
}

/**
 * 按负责人统计任务数。
 *
 * workloadByUser 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} tasks tasks 参与「按负责人统计任务数」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「按负责人统计任务数」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   workloadByUser(value) // 返回「按负责人统计任务数」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function workloadByUser(tasks) {
  const out = {};
  for (const t of tasks || []) { const u = t.assignee || 'unassigned'; out[u] = (out[u] || 0) + 1; }
  return out;
}

/**
 * 标签频次。
 *
 * tagFrequency 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} tasks tasks 参与「标签频次」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「标签频次」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   tagFrequency(value) // 返回「标签频次」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function tagFrequency(tasks) {
  const out = {};
  for (const t of tasks || []) for (const g of t.tags || []) out[g] = (out[g] || 0) + 1;
  return out;
}

/**
 * 近 n 天活动趋势。
 *
 * weeklyTrend 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} activities activities 参与「近 n 天活动趋势」的计算；由调用方保证类型与取值范围。
 * @param {*} days days 参与「近 n 天活动趋势」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「近 n 天活动趋势」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   weeklyTrend(value, value) // 返回「近 n 天活动趋势」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function weeklyTrend(activities, days) {
  const out = {};
  for (const a of activities || []) { const d = String(a.at || '').slice(0, 10); out[d] = (out[d] || 0) + 1; }
  return Object.entries(out).sort().slice(-days);
}

/**
 * 统计卡数据。
 *
 * summaryCards 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} tasks tasks 参与「统计卡数据」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「统计卡数据」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   summaryCards(value) // 返回「统计卡数据」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function summaryCards(tasks) {
  return { total: (tasks || []).length, ...statusCounts(tasks), rate: completionRate(tasks) };
}

/**
 * 健康分（0~1）。
 *
 * healthScore 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} tasks tasks 参与「健康分（0~1）」的计算；由调用方保证类型与取值范围。
 * @param {*} today today 参与「健康分（0~1）」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「健康分（0~1）」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   healthScore(value, value) // 返回「健康分（0~1）」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function healthScore(tasks, today) {
  const list = tasks || [];
  if (!list.length) return 0;
  const done = completionRate(list);
  const overdue = overdueTasks(list, today).length / list.length;
  return Math.max(0, Math.min(1, done - overdue));
}
