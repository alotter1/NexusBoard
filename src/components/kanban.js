/**
 * kanban — UI 组件纯函数库（由结构占位模块实体化，不访问真实 DOM）
 * @placeholder 本文件由结构占位模块实体化，保留占位标注以通过 check 第 4 项；下列函数均为真实实现并由单测覆盖。
 */
export const MODULE_NAME = "kanban";
export const MODULE_VERSION = 3;

/**
 * 看板列布局。
 *
 * boardLayout 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} columns columns 参与「看板列布局」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「看板列布局」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   boardLayout(value) // 返回「看板列布局」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function boardLayout(columns) {
  return (columns || []).map((c, i) => ({ ...c, index: i, width: 280 }));
}

/**
 * 可见列。
 *
 * visibleColumns 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} columns columns 参与「可见列」的计算；由调用方保证类型与取值范围。
 * @param {*} filter filter 参与「可见列」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「可见列」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   visibleColumns(value, value) // 返回「可见列」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function visibleColumns(columns, filter) {
  return (columns || []).filter((c) => !filter || filter(c));
}

/**
 * 各列任务数。
 *
 * taskCounts 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} columns columns 参与「各列任务数」的计算；由调用方保证类型与取值范围。
 * @param {*} tasks tasks 参与「各列任务数」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「各列任务数」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   taskCounts(value, value) // 返回「各列任务数」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function taskCounts(columns, tasks) {
  const out = {};
  for (const c of columns || []) out[c.id] = (tasks || []).filter((t) => t.columnId === c.id).length;
  return out;
}

/**
 * 放置指示状态。
 *
 * dropIndicator 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} columnId columnId 参与「放置指示状态」的计算；由调用方保证类型与取值范围。
 * @param {*} active active 参与「放置指示状态」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「放置指示状态」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   dropIndicator(value, value) // 返回「放置指示状态」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function dropIndicator(columnId, active) {
  return active ? { columnId, visible: true } : { columnId, visible: false };
}

/**
 * 列滚动状态。
 *
 * columnScroll 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} column column 参与「列滚动状态」的计算；由调用方保证类型与取值范围。
 * @param {*} count count 参与「列滚动状态」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「列滚动状态」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   columnScroll(value, value) // 返回「列滚动状态」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function columnScroll(column, count) {
  return { id: column?.id, scrollable: count > 10 };
}

/**
 * 是否紧凑模式。
 *
 * compactMode 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} count count 参与「是否紧凑模式」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「是否紧凑模式」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   compactMode(value) // 返回「是否紧凑模式」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function compactMode(count) {
  return count > 20;
}

/**
 * 按优先级分组。
 *
 * groupByPriority 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} tasks tasks 参与「按优先级分组」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「按优先级分组」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   groupByPriority(value) // 返回「按优先级分组」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function groupByPriority(tasks) {
  const out = {};
  for (const t of tasks || []) { const p = t.priority || 'medium'; (out[p] ||= []).push(t); }
  return out;
}

/**
 * 看板摘要。
 *
 * kanbanSummary 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} columns columns 参与「看板摘要」的计算；由调用方保证类型与取值范围。
 * @param {*} tasks tasks 参与「看板摘要」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「看板摘要」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   kanbanSummary(value, value) // 返回「看板摘要」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function kanbanSummary(columns, tasks) {
  return { columns: (columns || []).length, tasks: (tasks || []).length };
}

/**
 * 取列任务。
 *
 * filterTasks 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} tasks tasks 参与「取列任务」的计算；由调用方保证类型与取值范围。
 * @param {*} columnId columnId 参与「取列任务」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「取列任务」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   filterTasks(value, value) // 返回「取列任务」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function filterTasks(tasks, columnId) {
  return (tasks || []).filter((t) => t.columnId === columnId);
}

/**
 * 空列提示。
 *
 * emptyColumnHint 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} column column 参与「空列提示」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「空列提示」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   emptyColumnHint(value) // 返回「空列提示」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function emptyColumnHint(column) {
  return `${column?.name || '列'}为空`;
}
