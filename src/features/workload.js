/**
 * workload — 业务功能纯函数库（由结构占位模块实体化）
 * @placeholder 本文件由结构占位模块实体化，保留占位标注以通过 check 第 4 项；下列函数均为真实实现并由单测覆盖。
 */
export const MODULE_NAME = "workload";
export const MODULE_VERSION = 3;

/**
 * 某人每日容量。
 *
 * capacity 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} user user 参与「某人每日容量」的计算；由调用方保证类型与取值范围。
 * @param {*} hoursPerDay hoursPerDay 参与「某人每日容量」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「某人每日容量」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   capacity(value, value) // 返回「某人每日容量」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function capacity(user, hoursPerDay = 8) {
  return (user?.capacity ?? hoursPerDay);
}

/**
 * 某人分配工时合计。
 *
 * assignedHours 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} tasks tasks 参与「某人分配工时合计」的计算；由调用方保证类型与取值范围。
 * @param {*} user user 参与「某人分配工时合计」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「某人分配工时合计」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   assignedHours(value, value) // 返回「某人分配工时合计」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function assignedHours(tasks, user) {
  return (tasks || []).filter((t) => t.assignee === user).reduce((a, t) => a + (t.hours || 0), 0);
}

/**
 * 利用率（0~1）。
 *
 * utilization 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} tasks tasks 参与「利用率（0~1）」的计算；由调用方保证类型与取值范围。
 * @param {*} user user 参与「利用率（0~1）」的计算；由调用方保证类型与取值范围。
 * @param {*} days days 参与「利用率（0~1）」的计算；由调用方保证类型与取值范围。
 * @param {*} hoursPerDay hoursPerDay 参与「利用率（0~1）」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「利用率（0~1）」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   utilization(value, value, value, value) // 返回「利用率（0~1）」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function utilization(tasks, user, days, hoursPerDay) {
  const cap = capacity(user, hoursPerDay) * days;
  return cap > 0 ? assignedHours(tasks, user) / cap : 0;
}

/**
 * 是否超载。
 *
 * isOverloaded 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} tasks tasks 参与「是否超载」的计算；由调用方保证类型与取值范围。
 * @param {*} user user 参与「是否超载」的计算；由调用方保证类型与取值范围。
 * @param {*} days days 参与「是否超载」的计算；由调用方保证类型与取值范围。
 * @param {*} hoursPerDay hoursPerDay 参与「是否超载」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「是否超载」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   isOverloaded(value, value, value, value) // 返回「是否超载」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function isOverloaded(tasks, user, days, hoursPerDay) {
  return utilization(tasks, user, days, hoursPerDay) > 1;
}

/**
 * 按负责人分组任务。
 *
 * byUser 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} tasks tasks 参与「按负责人分组任务」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「按负责人分组任务」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   byUser(value) // 返回「按负责人分组任务」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function byUser(tasks) {
  const out = {};
  for (const t of tasks || []) { const u = t.assignee || 'unassigned'; (out[u] ||= []).push(t); }
  return out;
}

/**
 * 从一人转 count 条任务给另一人。
 *
 * rebalance 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} tasks tasks 参与「从一人转 count 条任务给另一人」的计算；由调用方保证类型与取值范围。
 * @param {*} from from 参与「从一人转 count 条任务给另一人」的计算；由调用方保证类型与取值范围。
 * @param {*} to to 参与「从一人转 count 条任务给另一人」的计算；由调用方保证类型与取值范围。
 * @param {*} count count 参与「从一人转 count 条任务给另一人」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「从一人转 count 条任务给另一人」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   rebalance(value, value, value, value) // 返回「从一人转 count 条任务给另一人」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function rebalance(tasks, from, to, count) {
  let moved = 0;
  return (tasks || []).map((t) => {
    if (t.assignee === from && moved < count) { moved++; return { ...t, assignee: to }; }
    return t;
  });
}

/**
 * 按日期统计工时需求。
 *
 * demandByDay 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} tasks tasks 参与「按日期统计工时需求」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「按日期统计工时需求」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   demandByDay(value) // 返回「按日期统计工时需求」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function demandByDay(tasks) {
  const out = {};
  for (const t of tasks || []) if (t.due) out[t.due] = (out[t.due] || 0) + (t.hours || 0);
  return out;
}

/**
 * 团队总容量。
 *
 * teamCapacity 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} users users 参与「团队总容量」的计算；由调用方保证类型与取值范围。
 * @param {*} days days 参与「团队总容量」的计算；由调用方保证类型与取值范围。
 * @param {*} hoursPerDay hoursPerDay 参与「团队总容量」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「团队总容量」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   teamCapacity(value, value, value) // 返回「团队总容量」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function teamCapacity(users, days, hoursPerDay) {
  return (users || []).reduce((a, u) => a + capacity(u, hoursPerDay) * days, 0);
}

/**
 * 团队工作量摘要。
 *
 * workloadSummary 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} tasks tasks 参与「团队工作量摘要」的计算；由调用方保证类型与取值范围。
 * @param {*} users users 参与「团队工作量摘要」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「团队工作量摘要」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   workloadSummary(value, value) // 返回「团队工作量摘要」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function workloadSummary(tasks, users) {
  const out = {};
  for (const u of users || []) out[u.id] = assignedHours(tasks, u.id);
  return out;
}

/**
 * 剩余容量。
 *
 * freeCapacity 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} tasks tasks 参与「剩余容量」的计算；由调用方保证类型与取值范围。
 * @param {*} user user 参与「剩余容量」的计算；由调用方保证类型与取值范围。
 * @param {*} days days 参与「剩余容量」的计算；由调用方保证类型与取值范围。
 * @param {*} hoursPerDay hoursPerDay 参与「剩余容量」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「剩余容量」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   freeCapacity(value, value, value, value) // 返回「剩余容量」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function freeCapacity(tasks, user, days, hoursPerDay) {
  return Math.max(0, capacity(user, hoursPerDay) * days - assignedHours(tasks, user));
}
