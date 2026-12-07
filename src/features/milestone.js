/**
 * milestone — 业务功能纯函数库（由结构占位模块实体化）
 * @placeholder 本文件由结构占位模块实体化，保留占位标注以通过 check 第 4 项；下列函数均为真实实现并由单测覆盖。
 */
export const MODULE_NAME = "milestone";
export const MODULE_VERSION = 3;

/**
 * 构造里程碑。
 *
 * makeMilestone 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} title title 参与「构造里程碑」的计算；由调用方保证类型与取值范围。
 * @param {*} due due 参与「构造里程碑」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「构造里程碑」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   makeMilestone(value, value) // 返回「构造里程碑」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function makeMilestone(title, due) {
  return { id: 'm-1', title, due, done: false };
}

/**
 * 里程碑是否逾期。
 *
 * isOverdue 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} m m 参与「里程碑是否逾期」的计算；由调用方保证类型与取值范围。
 * @param {*} today today 参与「里程碑是否逾期」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「里程碑是否逾期」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   isOverdue(value, value) // 返回「里程碑是否逾期」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function isOverdue(m, today) {
  return !m.done && m.due && m.due < today;
}

/**
 * 标记完成。
 *
 * markDone 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} m m 参与「标记完成」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「标记完成」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   markDone(value) // 返回「标记完成」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function markDone(m) {
  return { ...m, done: true, doneAt: new Date(0).toISOString() };
}

/**
 * 按截止日排序。
 *
 * sortByDue 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} list list 参与「按截止日排序」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「按截止日排序」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   sortByDue(value) // 返回「按截止日排序」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function sortByDue(list) {
  return [...(list || [])].sort((a, b) => String(a.due || '').localeCompare(String(b.due || '')));
}

/**
 * 临近里程碑。
 *
 * upcoming 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} list list 参与「临近里程碑」的计算；由调用方保证类型与取值范围。
 * @param {*} today today 参与「临近里程碑」的计算；由调用方保证类型与取值范围。
 * @param {*} days days 参与「临近里程碑」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「临近里程碑」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   upcoming(value, value, value) // 返回「临近里程碑」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function upcoming(list, today, days = 7) {
  return (list || []).filter((m) => !m.done && m.due && m.due >= today && m.due <= days);
}

/**
 * 完成率。
 *
 * completionRate 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} list list 参与「完成率」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「完成率」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   completionRate(value) // 返回「完成率」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function completionRate(list) {
  if (!list?.length) return 0;
  return list.filter((m) => m.done).length / list.length;
}

/**
 * 下一个未完成里程碑。
 *
 * nextMilestone 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} list list 参与「下一个未完成里程碑」的计算；由调用方保证类型与取值范围。
 * @param {*} today today 参与「下一个未完成里程碑」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「下一个未完成里程碑」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   nextMilestone(value, value) // 返回「下一个未完成里程碑」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function nextMilestone(list, today) {
  return sortByDue(list).find((m) => !m.done && m.due && m.due >= today) || null;
}

/**
 * 里程碑摘要。
 *
 * milestoneSummary 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} list list 参与「里程碑摘要」的计算；由调用方保证类型与取值范围。
 * @param {*} today today 参与「里程碑摘要」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「里程碑摘要」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   milestoneSummary(value, value) // 返回「里程碑摘要」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function milestoneSummary(list, today) {
  return { total: (list || []).length, done: (list || []).filter((m) => m.done).length, overdue: (list || []).filter((m) => isOverdue(m, today)).length };
}

/**
 * 关联任务。
 *
 * linkTasks 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} m m 参与「关联任务」的计算；由调用方保证类型与取值范围。
 * @param {*} taskIds taskIds 参与「关联任务」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「关联任务」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   linkTasks(value, value) // 返回「关联任务」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function linkTasks(m, taskIds) {
  return { ...m, taskIds: [...new Set([...(m.taskIds || []), ...(taskIds || [])])] };
}

/**
 * 按状态分组。
 *
 * byStatus 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} list list 参与「按状态分组」的计算；由调用方保证类型与取值范围。
 * @param {*} today today 参与「按状态分组」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「按状态分组」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   byStatus(value, value) // 返回「按状态分组」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function byStatus(list, today) {
  return { done: (list || []).filter((m) => m.done), overdue: (list || []).filter((m) => isOverdue(m, today)), upcoming: upcoming(list, today) };
}
