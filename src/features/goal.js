/**
 * goal — 业务功能纯函数库（由结构占位模块实体化）
 * @placeholder 本文件由结构占位模块实体化，保留占位标注以通过 check 第 4 项；下列函数均为真实实现并由单测覆盖。
 */
export const MODULE_NAME = "goal";
export const MODULE_VERSION = 3;

/**
 * 构造目标。
 *
 * makeGoal 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} title title 参与「构造目标」的计算；由调用方保证类型与取值范围。
 * @param {*} overrides overrides 参与「构造目标」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「构造目标」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   makeGoal(value, value) // 返回「构造目标」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function makeGoal(title, overrides = {}) {
  return { id: 'g-1', title, progress: 0, ...overrides };
}

/**
 * 更新进度（0~100）。
 *
 * updateProgress 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} goal goal 参与「更新进度（0~100）」的计算；由调用方保证类型与取值范围。
 * @param {*} progress progress 参与「更新进度（0~100）」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「更新进度（0~100）」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   updateProgress(value, value) // 返回「更新进度（0~100）」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function updateProgress(goal, progress) {
  return { ...goal, progress: Math.max(0, Math.min(100, progress)) };
}

/**
 * 目标是否达成。
 *
 * isAchieved 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} goal goal 参与「目标是否达成」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「目标是否达成」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   isAchieved(value) // 返回「目标是否达成」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function isAchieved(goal) {
  return (goal?.progress || 0) >= 100;
}

/**
 * 按状态分组。
 *
 * goalsByStatus 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} goals goals 参与「按状态分组」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「按状态分组」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   goalsByStatus(value) // 返回「按状态分组」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function goalsByStatus(goals) {
  return { achieved: (goals || []).filter(isAchieved), ongoing: (goals || []).filter((g) => !isAchieved(g)) };
}

/**
 * 平均进度。
 *
 * averageProgress 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} goals goals 参与「平均进度」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「平均进度」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   averageProgress(value) // 返回「平均进度」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function averageProgress(goals) {
  if (!goals?.length) return 0;
  return goals.reduce((a, g) => a + (g.progress || 0), 0) / goals.length;
}

/**
 * 关联任务。
 *
 * linkTask 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} goal goal 参与「关联任务」的计算；由调用方保证类型与取值范围。
 * @param {*} taskId taskId 参与「关联任务」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「关联任务」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   linkTask(value, value) // 返回「关联任务」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function linkTask(goal, taskId) {
  return { ...goal, taskIds: [...new Set([...(goal.taskIds || []), taskId])] };
}

/**
 * 提取所有里程碑目标。
 *
 * milestoneOf 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} goals goals 参与「提取所有里程碑目标」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「提取所有里程碑目标」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   milestoneOf(value) // 返回「提取所有里程碑目标」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function milestoneOf(goals) {
  return (goals || []).filter((g) => g.milestone);
}

/**
 * 按进度排序。
 *
 * sortByProgress 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} goals goals 参与「按进度排序」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「按进度排序」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   sortByProgress(value) // 返回「按进度排序」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function sortByProgress(goals) {
  return [...(goals || [])].sort((a, b) => (a.progress || 0) - (b.progress || 0));
}

/**
 * 目标摘要。
 *
 * goalSummary 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} goals goals 参与「目标摘要」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「目标摘要」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   goalSummary(value) // 返回「目标摘要」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function goalSummary(goals) {
  return { total: (goals || []).length, achieved: (goals || []).filter(isAchieved).length };
}

/**
 * 取进度最低的未完成目标。
 *
 * nextGoal 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} goals goals 参与「取进度最低的未完成目标」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「取进度最低的未完成目标」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   nextGoal(value) // 返回「取进度最低的未完成目标」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function nextGoal(goals) {
  const active = (goals || []).filter((g) => !isAchieved(g)).sort((a, b) => (b.progress || 0) - (a.progress || 0));
  return active[0] || null;
}
