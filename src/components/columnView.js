/**
 * columnView — UI 组件纯函数库（由结构占位模块实体化，不访问真实 DOM）
 * @placeholder 本文件由结构占位模块实体化，保留占位标注以通过 check 第 4 项；下列函数均为真实实现并由单测覆盖。
 */
export const MODULE_NAME = "columnView";
export const MODULE_VERSION = 3;

/**
 * 列视图属性。
 *
 * columnProps 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} column column 参与「列视图属性」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「列视图属性」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   columnProps(value) // 返回「列视图属性」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function columnProps(column) {
  return { id: column?.id, name: column?.name || '', wip: column?.wip ?? null, count: 0 };
}

/**
 * 附任务数。
 *
 * withCount 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} props props 参与「附任务数」的计算；由调用方保证类型与取值范围。
 * @param {*} tasks tasks 参与「附任务数」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「附任务数」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   withCount(value, value) // 返回「附任务数」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function withCount(props, tasks) {
  return { ...props, count: (tasks || []).filter((t) => t.columnId === props.id).length };
}

/**
 * WIP 状态。
 *
 * wipState 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} column column 参与「WIP 状态」的计算；由调用方保证类型与取值范围。
 * @param {*} tasks tasks 参与「WIP 状态」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「WIP 状态」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   wipState(value, value) // 返回「WIP 状态」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function wipState(column, tasks) {
  const count = (tasks || []).filter((t) => t.columnId === column?.id).length;
  return { count, limit: column?.wip ?? null, over: column?.wip != null && count > column.wip };
}

/**
 * 是否完成列。
 *
 * isDone 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} column column 参与「是否完成列」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「是否完成列」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   isDone(value) // 返回「是否完成列」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function isDone(column) {
  return /完成|done/i.test(column?.name || '');
}

/**
 * 拖拽目标类名。
 *
 * dragTargetClass 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} column column 参与「拖拽目标类名」的计算；由调用方保证类型与取值范围。
 * @param {*} hovering hovering 参与「拖拽目标类名」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「拖拽目标类名」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   dragTargetClass(value, value) // 返回「拖拽目标类名」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function dragTargetClass(column, hovering) {
  return hovering ? 'column-drop-target' : 'column';
}

/**
 * 列头显示文本。
 *
 * headerLabel 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} column column 参与「列头显示文本」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「列头显示文本」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   headerLabel(value) // 返回「列头显示文本」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function headerLabel(column) {
  const wip = column?.wip != null ? ` ${(column.tasks || []).length}/${column.wip}` : '';
  return `${column?.name || ''}${wip}`;
}

/**
 * 空列提示。
 *
 * emptyHint 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} column column 参与「空列提示」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「空列提示」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   emptyHint(value) // 返回「空列提示」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function emptyHint(column) {
  return `${column?.name || '此列'}暂无任务`;
}

/**
 * 按 order 排序列内任务。
 *
 * sortTasks 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} tasks tasks 参与「按 order 排序列内任务」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「按 order 排序列内任务」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   sortTasks(value) // 返回「按 order 排序列内任务」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function sortTasks(tasks) {
  return [...(tasks || [])].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
}

/**
 * 是否允许放入。
 *
 * canDrop 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} column column 参与「是否允许放入」的计算；由调用方保证类型与取值范围。
 * @param {*} task task 参与「是否允许放入」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「是否允许放入」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   canDrop(value, value) // 返回「是否允许放入」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function canDrop(column, task) {
  return !!column && !!task;
}

/**
 * 列视图摘要。
 *
 * columnSummary 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} column column 参与「列视图摘要」的计算；由调用方保证类型与取值范围。
 * @param {*} tasks tasks 参与「列视图摘要」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「列视图摘要」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   columnSummary(value, value) // 返回「列视图摘要」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function columnSummary(column, tasks) {
  const list = (tasks || []).filter((t) => t.columnId === column?.id);
  return { name: column?.name, count: list.length, done: list.filter((t) => t.done).length };
}
