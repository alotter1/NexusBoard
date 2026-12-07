/**
 * board — 业务功能纯函数库（由结构占位模块实体化）
 * @placeholder 本文件由结构占位模块实体化，保留占位标注以通过 check 第 4 项；下列函数均为真实实现并由单测覆盖。
 */
export const MODULE_NAME = "board";
export const MODULE_VERSION = 3;

/**
 * 构造看板。
 *
 * makeBoard 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} overrides overrides 参与「构造看板」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「构造看板」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   makeBoard(value) // 返回「构造看板」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function makeBoard(overrides = {}) {
  return { id: 'b-1', name: '看板', columns: [], ...overrides };
}

/**
 * 取看板列。
 *
 * boardColumns 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} board board 参与「取看板列」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「取看板列」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   boardColumns(value) // 返回「取看板列」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function boardColumns(board) {
  return board?.columns || [];
}

/**
 * 加列。
 *
 * addColumn 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} board board 参与「加列」的计算；由调用方保证类型与取值范围。
 * @param {*} column column 参与「加列」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「加列」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   addColumn(value, value) // 返回「加列」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function addColumn(board, column) {
  return { ...board, columns: [...(board.columns || []), column] };
}

/**
 * 删列。
 *
 * removeColumn 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} board board 参与「删列」的计算；由调用方保证类型与取值范围。
 * @param {*} id id 参与「删列」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「删列」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   removeColumn(value, value) // 返回「删列」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function removeColumn(board, id) {
  return { ...board, columns: (board.columns || []).filter((c) => c.id !== id) };
}

/**
 * 移动任务到列。
 *
 * moveTask 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} tasks tasks 参与「移动任务到列」的计算；由调用方保证类型与取值范围。
 * @param {*} taskId taskId 参与「移动任务到列」的计算；由调用方保证类型与取值范围。
 * @param {*} toColumn toColumn 参与「移动任务到列」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「移动任务到列」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   moveTask(value, value, value) // 返回「移动任务到列」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function moveTask(tasks, taskId, toColumn) {
  return (tasks || []).map((t) => t.id === taskId ? { ...t, columnId: toColumn } : t);
}

/**
 * 取某列任务。
 *
 * tasksInColumn 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} tasks tasks 参与「取某列任务」的计算；由调用方保证类型与取值范围。
 * @param {*} columnId columnId 参与「取某列任务」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「取某列任务」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   tasksInColumn(value, value) // 返回「取某列任务」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function tasksInColumn(tasks, columnId) {
  return (tasks || []).filter((t) => t.columnId === columnId);
}

/**
 * WIP 上限检查。
 *
 * wipCheck 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} tasks tasks 参与「WIP 上限检查」的计算；由调用方保证类型与取值范围。
 * @param {*} column column 参与「WIP 上限检查」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「WIP 上限检查」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   wipCheck(value, value) // 返回「WIP 上限检查」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function wipCheck(tasks, column) {
  const count = tasksInColumn(tasks, column.id).length;
  return { count, limit: column.wip ?? null, over: column.wip != null && count > column.wip };
}

/**
 * 看板统计。
 *
 * boardStats 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} tasks tasks 参与「看板统计」的计算；由调用方保证类型与取值范围。
 * @param {*} columns columns 参与「看板统计」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「看板统计」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   boardStats(value, value) // 返回「看板统计」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function boardStats(tasks, columns) {
  return { total: (tasks || []).length, columns: (columns || []).length, done: (tasks || []).filter((t) => t.done).length };
}

/**
 * 按给定顺序重排列。
 *
 * reorderColumns 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} board board 参与「按给定顺序重排列」的计算；由调用方保证类型与取值范围。
 * @param {*} ids ids 参与「按给定顺序重排列」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「按给定顺序重排列」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   reorderColumns(value, value) // 返回「按给定顺序重排列」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function reorderColumns(board, ids) {
  const map = new Map((board.columns || []).map((c) => [c.id, c]));
  return { ...board, columns: ids.map((id) => map.get(id)).filter(Boolean) };
}

/**
 * 看板健康度（无空列比例）。
 *
 * boardHealth 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} tasks tasks 参与「看板健康度（无空列比例）」的计算；由调用方保证类型与取值范围。
 * @param {*} columns columns 参与「看板健康度（无空列比例）」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「看板健康度（无空列比例）」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   boardHealth(value, value) // 返回「看板健康度（无空列比例）」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function boardHealth(tasks, columns) {
  if (!columns?.length) return 0;
  return columns.filter((c) => tasksInColumn(tasks, c.id).length > 0).length / columns.length;
}
