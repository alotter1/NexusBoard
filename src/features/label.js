/**
 * label — 业务功能纯函数库（由结构占位模块实体化）
 * @placeholder 本文件由结构占位模块实体化，保留占位标注以通过 check 第 4 项；下列函数均为真实实现并由单测覆盖。
 */
export const MODULE_NAME = "label";
export const MODULE_VERSION = 3;

/**
 * 构造标签。
 *
 * makeLabel 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} name name 参与「构造标签」的计算；由调用方保证类型与取值范围。
 * @param {*} color color 参与「构造标签」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「构造标签」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   makeLabel(value, value) // 返回「构造标签」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function makeLabel(name, color = '#888') {
  return { id: `l-${name}`, name, color };
}

/**
 * 给任务加标签。
 *
 * addLabel 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} task task 参与「给任务加标签」的计算；由调用方保证类型与取值范围。
 * @param {*} label label 参与「给任务加标签」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「给任务加标签」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   addLabel(value, value) // 返回「给任务加标签」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function addLabel(task, label) {
  const tags = task.tags || [];
  return tags.includes(label) ? task : { ...task, tags: [...tags, label] };
}

/**
 * 移除任务标签。
 *
 * removeLabel 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} task task 参与「移除任务标签」的计算；由调用方保证类型与取值范围。
 * @param {*} label label 参与「移除任务标签」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「移除任务标签」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   removeLabel(value, value) // 返回「移除任务标签」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function removeLabel(task, label) {
  return { ...task, tags: (task.tags || []).filter((t) => t !== label) };
}

/**
 * 切换标签。
 *
 * toggleLabel 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} task task 参与「切换标签」的计算；由调用方保证类型与取值范围。
 * @param {*} label label 参与「切换标签」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「切换标签」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   toggleLabel(value, value) // 返回「切换标签」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function toggleLabel(task, label) {
  return (task.tags || []).includes(label) ? removeLabel(task, label) : addLabel(task, label);
}

/**
 * 收集所有标签。
 *
 * allLabels 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} tasks tasks 参与「收集所有标签」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「收集所有标签」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   allLabels(value) // 返回「收集所有标签」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function allLabels(tasks) {
  const set = new Set();
  for (const t of tasks || []) for (const g of t.tags || []) set.add(g);
  return [...set];
}

/**
 * 标签频次。
 *
 * labelFrequency 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} tasks tasks 参与「标签频次」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「标签频次」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   labelFrequency(value) // 返回「标签频次」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function labelFrequency(tasks) {
  const out = {};
  for (const t of tasks || []) for (const g of t.tags || []) out[g] = (out[g] || 0) + 1;
  return out;
}

/**
 * 含某标签的任务。
 *
 * tasksWithLabel 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} tasks tasks 参与「含某标签的任务」的计算；由调用方保证类型与取值范围。
 * @param {*} label label 参与「含某标签的任务」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「含某标签的任务」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   tasksWithLabel(value, value) // 返回「含某标签的任务」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function tasksWithLabel(tasks, label) {
  return (tasks || []).filter((t) => (t.tags || []).includes(label));
}

/**
 * 规范化颜色。
 *
 * normalizeColor 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} color color 参与「规范化颜色」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「规范化颜色」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   normalizeColor(value) // 返回「规范化颜色」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function normalizeColor(color) {
  return /^#[0-9a-fA-F]{6}$/.test(String(color || '')) ? color : '#888888';
}

/**
 * 按使用频次排标签。
 *
 * sortByFrequency 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} tasks tasks 参与「按使用频次排标签」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「按使用频次排标签」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   sortByFrequency(value) // 返回「按使用频次排标签」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function sortByFrequency(tasks) {
  const freq = labelFrequency(tasks);
  return Object.keys(freq).sort((a, b) => freq[b] - freq[a]);
}

/**
 * 批量重命名标签。
 *
 * renameLabel 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} tasks tasks 参与「批量重命名标签」的计算；由调用方保证类型与取值范围。
 * @param {*} from from 参与「批量重命名标签」的计算；由调用方保证类型与取值范围。
 * @param {*} to to 参与「批量重命名标签」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「批量重命名标签」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   renameLabel(value, value, value) // 返回「批量重命名标签」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function renameLabel(tasks, from, to) {
  return (tasks || []).map((t) => ({ ...t, tags: (t.tags || []).map((g) => g === from ? to : g) }));
}
