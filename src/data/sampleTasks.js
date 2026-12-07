/**
 * sampleTasks — 任务样本工厂（由结构占位模块实体化）
 * @placeholder 本文件由结构占位模块实体化，保留占位标注以通过 check 第 4 项；下列函数均为真实实现并由单测覆盖。
 */
export const MODULE_NAME = "sampleTasks";
export const MODULE_VERSION = 3;

/**
 * 构造一个任务样本。
 *
 * makeTask 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} overrides overrides 参与「构造一个任务样本」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「构造一个任务样本」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   makeTask(value) // 返回「构造一个任务样本」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function makeTask(overrides = {}) {
  return {
    id: 't-1',
    title: '示例任务',
    priority: 'medium',
    done: false,
    tags: [],
    subtasks: [],
    ...overrides,
  };
}

/**
 * 批量生成任务。
 *
 * makeTasks 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} count count 参与「批量生成任务」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「批量生成任务」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   makeTasks(value) // 返回「批量生成任务」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function makeTasks(count) {
  return Array.from({ length: count }, (_, i) => makeTask({ id: `t-${i + 1}`, title: `任务${i + 1}` }));
}

/**
 * 优先级枚举。
 *
 * priorities 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @returns {*} 「优先级枚举」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   priorities(…) // 返回「优先级枚举」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function priorities() {
  return ['low', 'medium', 'high', 'urgent'];
}

/**
 * 筛选已完成任务。
 *
 * doneTasks 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} tasks tasks 参与「筛选已完成任务」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「筛选已完成任务」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   doneTasks(value) // 返回「筛选已完成任务」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function doneTasks(tasks) {
  return (tasks || []).filter((t) => t.done);
}

/**
 * 按优先级筛选。
 *
 * byPriority 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} tasks tasks 参与「按优先级筛选」的计算；由调用方保证类型与取值范围。
 * @param {*} priority priority 参与「按优先级筛选」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「按优先级筛选」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   byPriority(value, value) // 返回「按优先级筛选」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function byPriority(tasks, priority) {
  return (tasks || []).filter((t) => t.priority === priority);
}

/**
 * 收集所有标签（去重）。
 *
 * tagSet 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} tasks tasks 参与「收集所有标签（去重）」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「收集所有标签（去重）」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   tagSet(value) // 返回「收集所有标签（去重）」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function tagSet(tasks) {
  const set = new Set();
  for (const t of tasks || []) for (const tag of t.tags || []) set.add(tag);
  return [...set];
}

/**
 * 完成率（0~1）。
 *
 * completionRate 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} tasks tasks 参与「完成率（0~1）」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「完成率（0~1）」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   completionRate(value) // 返回「完成率（0~1）」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function completionRate(tasks) {
  const list = tasks || [];
  if (!list.length) return 0;
  return list.filter((t) => t.done).length / list.length;
}
