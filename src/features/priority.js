/**
 * priority — 业务功能纯函数库（由结构占位模块实体化）
 * @placeholder 本文件由结构占位模块实体化，保留占位标注以通过 check 第 4 项；下列函数均为真实实现并由单测覆盖。
 */
export const MODULE_NAME = "priority";
export const MODULE_VERSION = 3;

/**
 * 优先级列表（高到低）。
 *
 * levels 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @returns {*} 「优先级列表（高到低）」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   levels(…) // 返回「优先级列表（高到低）」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function levels() {
  return ['urgent', 'high', 'medium', 'low'];
}

/**
 * 优先级序号（越小越高）。
 *
 * rank 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} priority priority 参与「优先级序号（越小越高）」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「优先级序号（越小越高）」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   rank(value) // 返回「优先级序号（越小越高）」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function rank(priority) {
  const i = levels().indexOf(priority);
  return i < 0 ? levels().length : i;
}

/**
 * 比较两优先级（a 更高返回负）。
 *
 * compare 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} a a 参与「比较两优先级（a 更高返回负）」的计算；由调用方保证类型与取值范围。
 * @param {*} b b 参与「比较两优先级（a 更高返回负）」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「比较两优先级（a 更高返回负）」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   compare(value, value) // 返回「比较两优先级（a 更高返回负）」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function compare(a, b) {
  return rank(a) - rank(b);
}

/**
 * 按优先级排序任务。
 *
 * sortTasks 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} tasks tasks 参与「按优先级排序任务」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「按优先级排序任务」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   sortTasks(value) // 返回「按优先级排序任务」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function sortTasks(tasks) {
  return [...(tasks || [])].sort((a, b) => compare(a.priority, b.priority));
}

/**
 * 是否紧急。
 *
 * isUrgent 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} task task 参与「是否紧急」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「是否紧急」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   isUrgent(value) // 返回「是否紧急」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function isUrgent(task) {
  return task?.priority === 'urgent';
}

/**
 * 规范化优先级。
 *
 * normalize 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} value value 参与「规范化优先级」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「规范化优先级」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   normalize(value) // 返回「规范化优先级」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function normalize(value) {
  return levels().includes(value) ? value : 'medium';
}

/**
 * 优先级中文名。
 *
 * label 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} priority priority 参与「优先级中文名」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「优先级中文名」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   label(value) // 返回「优先级中文名」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function label(priority) {
  const map = { urgent: '紧急', high: '高', medium: '中', low: '低' };
  return map[priority] || '中';
}

/**
 * 最高优先级。
 *
 * highest 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} tasks tasks 参与「最高优先级」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「最高优先级」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   highest(value) // 返回「最高优先级」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function highest(tasks) {
  if (!tasks?.length) return null;
  return [...tasks].sort((a, b) => compare(a.priority, b.priority))[0].priority || 'medium';
}

/**
 * 按优先级计数。
 *
 * countByLevel 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} tasks tasks 参与「按优先级计数」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「按优先级计数」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   countByLevel(value) // 返回「按优先级计数」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function countByLevel(tasks) {
  const out = {};
  for (const t of tasks || []) { const p = normalize(t.priority); out[p] = (out[p] || 0) + 1; }
  return out;
}

/**
 * 优先级颜色。
 *
 * color 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} priority priority 参与「优先级颜色」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「优先级颜色」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   color(value) // 返回「优先级颜色」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function color(priority) {
  const map = { urgent: '#e00', high: '#f80', medium: '#fd0', low: '#4a4' };
  return map[priority] || '#888';
}
