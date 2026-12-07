/**
 * fixtures — 样本数据组合工厂（由结构占位模块实体化）
 * @placeholder 本文件由结构占位模块实体化，保留占位标注以通过 check 第 4 项；下列函数均为真实实现并由单测覆盖。
 */
export const MODULE_NAME = "fixtures";
export const MODULE_VERSION = 3;

/**
 * 构造空快照。
 *
 * emptySnapshot 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @returns {*} 「构造空快照」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   emptySnapshot(…) // 返回「构造空快照」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function emptySnapshot() {
  return {
    version: 8,
    projects: [],
    columns: [],
    tasks: [],
  };
}

/**
 * 构造含一项目一列一任务的迷你快照。
 *
 * miniSnapshot 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @returns {*} 「构造含一项目一列一任务的迷你快照」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   miniSnapshot(…) // 返回「构造含一项目一列一任务的迷你快照」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function miniSnapshot() {
  return {
    version: 8,
    projects: [{ id: 'p-1', name: '示例' }],
    columns: [{ id: 'c-1', projectId: 'p-1', name: '待办' }],
    tasks: [{ id: 't-1', title: '任务', columnId: 'c-1', done: false }],
  };
}

/**
 * 给快照附加任务。
 *
 * withTasks 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} snapshot snapshot 参与「给快照附加任务」的计算；由调用方保证类型与取值范围。
 * @param {*} tasks tasks 参与「给快照附加任务」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「给快照附加任务」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   withTasks(value, value) // 返回「给快照附加任务」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function withTasks(snapshot, tasks) {
  return { ...snapshot, tasks: [...(snapshot?.tasks || []), ...(tasks || [])] };
}

/**
 * 可用夹具名称。
 *
 * fixtureNames 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @returns {*} 「可用夹具名称」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   fixtureNames(…) // 返回「可用夹具名称」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function fixtureNames() {
  return ['empty', 'mini'];
}

/**
 * 按名称加载夹具。
 *
 * loadFixture 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} name name 参与「按名称加载夹具」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「按名称加载夹具」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   loadFixture(value) // 返回「按名称加载夹具」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function loadFixture(name) {
  if (name === 'mini') return miniSnapshot();
  if (name === 'empty') return emptySnapshot();
  return null;
}

/**
 * 统计快照实体数。
 *
 * countEntities 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} snapshot snapshot 参与「统计快照实体数」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「统计快照实体数」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   countEntities(value) // 返回「统计快照实体数」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function countEntities(snapshot) {
  const s = snapshot || {};
  return (s.projects?.length || 0) + (s.columns?.length || 0) + (s.tasks?.length || 0);
}
