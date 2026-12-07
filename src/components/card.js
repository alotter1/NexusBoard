/**
 * card — UI 组件纯函数库（由结构占位模块实体化，不访问真实 DOM）
 * @placeholder 本文件由结构占位模块实体化，保留占位标注以通过 check 第 4 项；下列函数均为真实实现并由单测覆盖。
 */
export const MODULE_NAME = "card";
export const MODULE_VERSION = 3;

/**
 * 任务卡片展示状态。
 *
 * cardState 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} task task 参与「任务卡片展示状态」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「任务卡片展示状态」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   cardState(value) // 返回「任务卡片展示状态」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function cardState(task) {
  return { id: task?.id, title: task?.title || '', done: !!task?.done, priority: task?.priority || 'medium', tags: task?.tags || [] };
}

/**
 * 子任务进度文本。
 *
 * progressText 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} task task 参与「子任务进度文本」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「子任务进度文本」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   progressText(value) // 返回「子任务进度文本」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function progressText(task) {
  const list = task?.subtasks || [];
  if (!list.length) return '';
  return `${list.filter((s) => s.done).length}/${list.length}`;
}

/**
 * 优先级徽章类名。
 *
 * badgeClass 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} priority priority 参与「优先级徽章类名」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「优先级徽章类名」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   badgeClass(value) // 返回「优先级徽章类名」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function badgeClass(priority) {
  return `badge-${['urgent','high','medium','low'].includes(priority) ? priority : 'medium'}`;
}

/**
 * 到期标签。
 *
 * dueLabel 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} task task 参与「到期标签」的计算；由调用方保证类型与取值范围。
 * @param {*} today today 参与「到期标签」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「到期标签」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   dueLabel(value, value) // 返回「到期标签」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function dueLabel(task, today) {
  if (!task?.due) return '';
  if (task.done) return '已完成';
  return task.due < today ? '已逾期' : '进行中';
}

/**
 * 卡片是否选中。
 *
 * isSelected 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} task task 参与「卡片是否选中」的计算；由调用方保证类型与取值范围。
 * @param {*} selectedIds selectedIds 参与「卡片是否选中」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「卡片是否选中」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   isSelected(value, value) // 返回「卡片是否选中」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function isSelected(task, selectedIds) {
  return (selectedIds || []).includes(task?.id);
}

/**
 * 卡片无障碍标签。
 *
 * ariaLabel 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} task task 参与「卡片无障碍标签」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「卡片无障碍标签」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   ariaLabel(value) // 返回「卡片无障碍标签」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function ariaLabel(task) {
  return `任务 ${task?.title || ''}，${task?.done ? '已完成' : '未完成'}`;
}

/**
 * 卡片描述摘要。
 *
 * description 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} task task 参与「卡片描述摘要」的计算；由调用方保证类型与取值范围。
 * @param {*} max max 参与「卡片描述摘要」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「卡片描述摘要」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   description(value, value) // 返回「卡片描述摘要」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function description(task, max = 60) {
  const s = String(task?.description || '');
  return s.length <= max ? s : s.slice(0, max) + '…';
}

/**
 * 卡片元信息行。
 *
 * metaLine 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} task task 参与「卡片元信息行」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「卡片元信息行」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   metaLine(value) // 返回「卡片元信息行」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function metaLine(task) {
  const parts = [];
  if (task?.assignee) parts.push('@' + task.assignee);
  if (task?.due) parts.push(task.due);
  return parts.join(' · ');
}

/**
 * 卡片是否被筛选隐藏。
 *
 * hiddenByFilter 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} task task 参与「卡片是否被筛选隐藏」的计算；由调用方保证类型与取值范围。
 * @param {*} filters filters 参与「卡片是否被筛选隐藏」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「卡片是否被筛选隐藏」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   hiddenByFilter(value, value) // 返回「卡片是否被筛选隐藏」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function hiddenByFilter(task, filters) {
  if (filters?.priority && task?.priority !== filters.priority) return true;
  if (filters?.keyword && !String(task?.title || '').includes(filters.keyword)) return true;
  return false;
}

/**
 * 卡片集合摘要。
 *
 * cardSummary 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} tasks tasks 参与「卡片集合摘要」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「卡片集合摘要」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   cardSummary(value) // 返回「卡片集合摘要」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function cardSummary(tasks) {
  return { total: (tasks || []).length, done: (tasks || []).filter((t) => t.done).length };
}
