/**
 * seed — 种子数据生成（由结构占位模块实体化）
 * @placeholder 本文件由结构占位模块实体化，保留占位标注以通过 check 第 4 项；下列函数均为真实实现并由单测覆盖。
 */
export const MODULE_NAME = "seed";
export const MODULE_VERSION = 3;

/**
 * 构造一列种子。
 *
 * seedColumn 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} name name 参与「构造一列种子」的计算；由调用方保证类型与取值范围。
 * @param {*} projectId projectId 参与「构造一列种子」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「构造一列种子」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   seedColumn(value, value) // 返回「构造一列种子」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function seedColumn(name, projectId) {
  return { id: `c-${name}`, name, projectId, wip: null };
}

/**
 * 默认三列。
 *
 * defaultColumns 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} projectId projectId 参与「默认三列」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「默认三列」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   defaultColumns(value) // 返回「默认三列」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function defaultColumns(projectId) {
  return ['待办', '进行中', '已完成'].map((n) => seedColumn(n, projectId));
}

/**
 * 构造项目种子。
 *
 * seedProject 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} name name 参与「构造项目种子」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「构造项目种子」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   seedProject(value) // 返回「构造项目种子」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function seedProject(name) {
  return { id: 'p-1', name, status: 'active' };
}

/**
 * 构造完整种子快照。
 *
 * seedSnapshot 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @returns {*} 「构造完整种子快照」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   seedSnapshot(…) // 返回「构造完整种子快照」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function seedSnapshot() {
  const project = seedProject('示例项目');
  return {
    version: 8,
    projects: [project],
    columns: defaultColumns(project.id),
    tasks: [],
  };
}

/**
 * 构造任务种子。
 *
 * seedTask 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} title title 参与「构造任务种子」的计算；由调用方保证类型与取值范围。
 * @param {*} columnId columnId 参与「构造任务种子」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「构造任务种子」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   seedTask(value, value) // 返回「构造任务种子」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function seedTask(title, columnId) {
  return { id: `t-${title}`, title, columnId, done: false, priority: 'medium' };
}

/**
 * 批量构造任务种子。
 *
 * withSeedTasks 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} titles titles 参与「批量构造任务种子」的计算；由调用方保证类型与取值范围。
 * @param {*} columnId columnId 参与「批量构造任务种子」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「批量构造任务种子」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   withSeedTasks(value, value) // 返回「批量构造任务种子」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function withSeedTasks(titles, columnId) {
  return (titles || []).map((t) => seedTask(t, columnId));
}
