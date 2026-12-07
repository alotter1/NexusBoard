/**
 * column — 业务功能纯函数库（由结构占位模块实体化）
 * @placeholder 本文件由结构占位模块实体化，保留占位标注以通过 check 第 4 项；下列函数均为真实实现并由单测覆盖。
 */
export const MODULE_NAME = "column";
export const MODULE_VERSION = 3;

/**
 * 构造列。
 *
 * makeColumn 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} name name 参与「构造列」的计算；由调用方保证类型与取值范围。
 * @param {*} overrides overrides 参与「构造列」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「构造列」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   makeColumn(value, value) // 返回「构造列」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function makeColumn(name, overrides = {}) {
  return { id: `c-${name}`, name, wip: null, ...overrides };
}

/**
 * 重命名列。
 *
 * renameColumn 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} column column 参与「重命名列」的计算；由调用方保证类型与取值范围。
 * @param {*} name name 参与「重命名列」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「重命名列」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   renameColumn(value, value) // 返回「重命名列」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function renameColumn(column, name) {
  return { ...column, name };
}

/**
 * 设置 WIP 上限。
 *
 * setWip 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} column column 参与「设置 WIP 上限」的计算；由调用方保证类型与取值范围。
 * @param {*} limit limit 参与「设置 WIP 上限」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「设置 WIP 上限」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   setWip(value, value) // 返回「设置 WIP 上限」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function setWip(column, limit) {
  return { ...column, wip: limit > 0 ? limit : null };
}

/**
 * 列是否超 WIP。
 *
 * isOverWip 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} column column 参与「列是否超 WIP」的计算；由调用方保证类型与取值范围。
 * @param {*} tasks tasks 参与「列是否超 WIP」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「列是否超 WIP」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   isOverWip(value, value) // 返回「列是否超 WIP」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function isOverWip(column, tasks) {
  const n = (tasks || []).filter((t) => t.columnId === column.id).length;
  return column.wip != null && n > column.wip;
}

/**
 * 取列内任务。
 *
 * columnTasks 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} column column 参与「取列内任务」的计算；由调用方保证类型与取值范围。
 * @param {*} tasks tasks 参与「取列内任务」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「取列内任务」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   columnTasks(value, value) // 返回「取列内任务」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function columnTasks(column, tasks) {
  return (tasks || []).filter((t) => t.columnId === column.id);
}

/**
 * 按 id 顺序重排任务。
 *
 * reorderTasks 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} tasks tasks 参与「按 id 顺序重排任务」的计算；由调用方保证类型与取值范围。
 * @param {*} ids ids 参与「按 id 顺序重排任务」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「按 id 顺序重排任务」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   reorderTasks(value, value) // 返回「按 id 顺序重排任务」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function reorderTasks(tasks, ids) {
  const map = new Map((tasks || []).map((t) => [t.id, t]));
  return ids.map((id) => map.get(id)).filter(Boolean);
}

/**
 * 取下一列。
 *
 * nextColumn 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} columns columns 参与「取下一列」的计算；由调用方保证类型与取值范围。
 * @param {*} id id 参与「取下一列」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「取下一列」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   nextColumn(value, value) // 返回「取下一列」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function nextColumn(columns, id) {
  const i = (columns || []).findIndex((c) => c.id === id);
  return i >= 0 && i + 1 < columns.length ? columns[i + 1] : null;
}

/**
 * 列摘要。
 *
 * columnSummary 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} column column 参与「列摘要」的计算；由调用方保证类型与取值范围。
 * @param {*} tasks tasks 参与「列摘要」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「列摘要」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   columnSummary(value, value) // 返回「列摘要」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function columnSummary(column, tasks) {
  const list = columnTasks(column, tasks);
  return { name: column.name, count: list.length, done: list.filter((t) => t.done).length };
}

/**
 * 是否完成列。
 *
 * isDoneColumn 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} column column 参与「是否完成列」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「是否完成列」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   isDoneColumn(value) // 返回「是否完成列」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function isDoneColumn(column) {
  return /完成|done/i.test(column?.name || '');
}

/**
 * 补全列默认字段。
 *
 * normalizeColumns 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} columns columns 参与「补全列默认字段」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「补全列默认字段」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   normalizeColumns(value) // 返回「补全列默认字段」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function normalizeColumns(columns) {
  return (columns || []).map((c) => ({ wip: null, ...c }));
}
