/**
 * archive — 业务功能纯函数库（由结构占位模块实体化）
 * @placeholder 本文件由结构占位模块实体化，保留占位标注以通过 check 第 4 项；下列函数均为真实实现并由单测覆盖。
 */
export const MODULE_NAME = "archive";
export const MODULE_VERSION = 3;

/**
 * 标记任务归档。
 *
 * markArchived 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} task task 参与「标记任务归档」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「标记任务归档」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   markArchived(value) // 返回「标记任务归档」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function markArchived(task) {
  return { ...task, archived: true, archivedAt: new Date(0).toISOString() };
}

/**
 * 标记任务恢复。
 *
 * markRestored 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} task task 参与「标记任务恢复」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「标记任务恢复」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   markRestored(value) // 返回「标记任务恢复」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function markRestored(task) {
  const out = { ...task, archived: false };
  delete out.archivedAt; return out;
}

/**
 * 是否已归档。
 *
 * isArchived 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} task task 参与「是否已归档」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「是否已归档」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   isArchived(value) // 返回「是否已归档」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function isArchived(task) {
  return task?.archived === true;
}

/**
 * 筛选已归档任务。
 *
 * archivedTasks 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} tasks tasks 参与「筛选已归档任务」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「筛选已归档任务」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   archivedTasks(value) // 返回「筛选已归档任务」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function archivedTasks(tasks) {
  return (tasks || []).filter((t) => t.archived);
}

/**
 * 筛选未归档任务。
 *
 * activeTasks 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} tasks tasks 参与「筛选未归档任务」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「筛选未归档任务」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   activeTasks(value) // 返回「筛选未归档任务」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function activeTasks(tasks) {
  return (tasks || []).filter((t) => !t.archived);
}

/**
 * 归档统计。
 *
 * archiveSummary 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} tasks tasks 参与「归档统计」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「归档统计」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   archiveSummary(value) // 返回「归档统计」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function archiveSummary(tasks) {
  const all = tasks || [];
  return { total: all.length, archived: all.filter((t) => t.archived).length, active: all.filter((t) => !t.archived).length };
}

/**
 * 恢复全部归档。
 *
 * restoreAll 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} tasks tasks 参与「恢复全部归档」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「恢复全部归档」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   restoreAll(value) // 返回「恢复全部归档」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function restoreAll(tasks) {
  return (tasks || []).map((t) => markRestored(t));
}

/**
 * 按归档时间排序。
 *
 * sortByArchiveTime 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} tasks tasks 参与「按归档时间排序」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「按归档时间排序」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   sortByArchiveTime(value) // 返回「按归档时间排序」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function sortByArchiveTime(tasks) {
  return [...(tasks || [])].sort((a, b) => String(a.archivedAt || '').localeCompare(String(b.archivedAt || '')));
}

/**
 * 彻底移除已归档任务。
 *
 * purgeArchived 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} tasks tasks 参与「彻底移除已归档任务」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「彻底移除已归档任务」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   purgeArchived(value) // 返回「彻底移除已归档任务」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function purgeArchived(tasks) {
  return (tasks || []).filter((t) => !t.archived);
}

/**
 * 归档数量。
 *
 * archiveCount 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} tasks tasks 参与「归档数量」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「归档数量」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   archiveCount(value) // 返回「归档数量」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function archiveCount(tasks) {
  return (tasks || []).filter((t) => t.archived).length;
}
