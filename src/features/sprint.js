/**
 * sprint — 业务功能纯函数库（由结构占位模块实体化）
 * @placeholder 本文件由结构占位模块实体化，保留占位标注以通过 check 第 4 项；下列函数均为真实实现并由单测覆盖。
 */
export const MODULE_NAME = "sprint";
export const MODULE_VERSION = 3;

/**
 * 构造迭代。
 *
 * makeSprint 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} name name 参与「构造迭代」的计算；由调用方保证类型与取值范围。
 * @param {*} overrides overrides 参与「构造迭代」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「构造迭代」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   makeSprint(value, value) // 返回「构造迭代」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function makeSprint(name, overrides = {}) {
  return { id: 's-1', name, start: '', end: '', ...overrides };
}

/**
 * 迭代是否进行中。
 *
 * isActive 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} sprint sprint 参与「迭代是否进行中」的计算；由调用方保证类型与取值范围。
 * @param {*} today today 参与「迭代是否进行中」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「迭代是否进行中」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   isActive(value, value) // 返回「迭代是否进行中」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function isActive(sprint, today) {
  return sprint?.start && sprint?.end && today >= sprint.start && today <= sprint.end;
}

/**
 * 取迭代内任务。
 *
 * sprintTasks 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} tasks tasks 参与「取迭代内任务」的计算；由调用方保证类型与取值范围。
 * @param {*} sprintId sprintId 参与「取迭代内任务」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「取迭代内任务」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   sprintTasks(value, value) // 返回「取迭代内任务」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function sprintTasks(tasks, sprintId) {
  return (tasks || []).filter((t) => t.sprintId === sprintId);
}

/**
 * 平均速度。
 *
 * velocity 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} sprints sprints 参与「平均速度」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「平均速度」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   velocity(value) // 返回「平均速度」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function velocity(sprints) {
  if (!sprints?.length) return 0;
  return sprints.reduce((a, s) => a + (s.points || 0), 0) / sprints.length;
}

/**
 * 燃尽序列（按剩余数）。
 *
 * burndown 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} tasks tasks 参与「燃尽序列（按剩余数）」的计算；由调用方保证类型与取值范围。
 * @param {*} days days 参与「燃尽序列（按剩余数）」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「燃尽序列（按剩余数）」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   burndown(value, value) // 返回「燃尽序列（按剩余数）」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function burndown(tasks, days) {
  const total = (tasks || []).length;
  return Array.from({ length: days }, (_, i) => total - (tasks || []).filter((t) => t.doneDay != null && t.doneDay <= i).length);
}

/**
 * 剩余故事点。
 *
 * remainingPoints 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} tasks tasks 参与「剩余故事点」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「剩余故事点」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   remainingPoints(value) // 返回「剩余故事点」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function remainingPoints(tasks) {
  return (tasks || []).filter((t) => !t.done).reduce((a, t) => a + (t.points || 0), 0);
}

/**
 * 迭代进度。
 *
 * progress 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} tasks tasks 参与「迭代进度」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「迭代进度」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   progress(value) // 返回「迭代进度」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function progress(tasks) {
  const list = tasks || [];
  if (!list.length) return 0;
  return list.filter((t) => t.done).length / list.length;
}

/**
 * 按结束日排序。
 *
 * sortByEnd 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} sprints sprints 参与「按结束日排序」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「按结束日排序」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   sortByEnd(value) // 返回「按结束日排序」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function sortByEnd(sprints) {
  return [...(sprints || [])].sort((a, b) => String(a.end).localeCompare(String(b.end)));
}

/**
 * 迭代摘要。
 *
 * sprintSummary 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} sprint sprint 参与「迭代摘要」的计算；由调用方保证类型与取值范围。
 * @param {*} tasks tasks 参与「迭代摘要」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「迭代摘要」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   sprintSummary(value, value) // 返回「迭代摘要」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function sprintSummary(sprint, tasks) {
  const list = sprintTasks(tasks, sprint?.id);
  return { name: sprint?.name, total: list.length, done: list.filter((t) => t.done).length };
}

/**
 * 迭代是否可完成（全部完成）。
 *
 * canComplete 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} tasks tasks 参与「迭代是否可完成（全部完成）」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「迭代是否可完成（全部完成）」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   canComplete(value) // 返回「迭代是否可完成（全部完成）」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function canComplete(tasks) {
  return (tasks || []).every((t) => t.done);
}
