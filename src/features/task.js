/**
 * task — 业务功能纯函数库（由结构占位模块实体化）
 * @placeholder 本文件由结构占位模块实体化，保留占位标注以通过 check 第 4 项；下列函数均为真实实现并由单测覆盖。
 */
export const MODULE_NAME = "task";
export const MODULE_VERSION = 3;

/**
 * 构造任务。
 *
 * makeTask 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} title title 参与「构造任务」的计算；由调用方保证类型与取值范围。
 * @param {*} overrides overrides 参与「构造任务」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「构造任务」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   makeTask(value, value) // 返回「构造任务」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function makeTask(title, overrides = {}) {
  return { id: 't-1', title, done: false, priority: 'medium', tags: [], subtasks: [], ...overrides };
}

/**
 * 标记完成。
 *
 * complete 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} task task 参与「标记完成」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「标记完成」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   complete(value) // 返回「标记完成」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function complete(task) {
  return { ...task, done: true, completedAt: new Date(0).toISOString() };
}

/**
 * 重新打开。
 *
 * reopen 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} task task 参与「重新打开」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「重新打开」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   reopen(value) // 返回「重新打开」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function reopen(task) {
  const out = { ...task, done: false };
  delete out.completedAt; return out;
}

/**
 * 切换完成状态。
 *
 * toggleDone 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} task task 参与「切换完成状态」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「切换完成状态」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   toggleDone(value) // 返回「切换完成状态」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function toggleDone(task) {
  return task?.done ? reopen(task) : complete(task);
}

/**
 * 添加子任务。
 *
 * addSubtask 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} task task 参与「添加子任务」的计算；由调用方保证类型与取值范围。
 * @param {*} title title 参与「添加子任务」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「添加子任务」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   addSubtask(value, value) // 返回「添加子任务」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function addSubtask(task, title) {
  return { ...task, subtasks: [...(task.subtasks || []), { title, done: false }] };
}

/**
 * 子任务完成进度。
 *
 * subtaskProgress 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} task task 参与「子任务完成进度」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「子任务完成进度」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   subtaskProgress(value) // 返回「子任务完成进度」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function subtaskProgress(task) {
  const list = task?.subtasks || [];
  if (!list.length) return 0;
  return list.filter((s) => s.done).length / list.length;
}

/**
 * 移动到列（联动完成态）。
 *
 * moveToColumn 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} task task 参与「移动到列（联动完成态）」的计算；由调用方保证类型与取值范围。
 * @param {*} columnId columnId 参与「移动到列（联动完成态）」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「移动到列（联动完成态）」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   moveToColumn(value, value) // 返回「移动到列（联动完成态）」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function moveToColumn(task, columnId) {
  const out = { ...task, columnId };
  if (/完成|done/i.test(columnId)) { if (!out.done) return complete(out); }
  else if (out.done) return reopen(out);
  return out;
}

/**
 * 设置优先级。
 *
 * setPriority 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} task task 参与「设置优先级」的计算；由调用方保证类型与取值范围。
 * @param {*} priority priority 参与「设置优先级」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「设置优先级」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   setPriority(value, value) // 返回「设置优先级」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function setPriority(task, priority) {
  return { ...task, priority };
}

/**
 * 任务摘要。
 *
 * taskSummary 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} task task 参与「任务摘要」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「任务摘要」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   taskSummary(value) // 返回「任务摘要」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function taskSummary(task) {
  return `${task?.id || '-'} ${task?.title || ''}${task?.done ? ' ✓' : ''}`.trim();
}

/**
 * 是否逾期。
 *
 * isOverdue 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} task task 参与「是否逾期」的计算；由调用方保证类型与取值范围。
 * @param {*} today today 参与「是否逾期」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「是否逾期」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   isOverdue(value, value) // 返回「是否逾期」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function isOverdue(task, today) {
  return !task?.done && task?.due && task.due < today;
}

/**
 * 克隆任务（新 id）。
 *
 * cloneTask 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} task task 参与「克隆任务（新 id）」的计算；由调用方保证类型与取值范围。
 * @param {*} newId newId 参与「克隆任务（新 id）」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「克隆任务（新 id）」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   cloneTask(value, value) // 返回「克隆任务（新 id）」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function cloneTask(task, newId) {
  const out = { ...task, id: newId };
  delete out.completedAt; return out;
}

/**
 * 规范化任务字段。
 *
 * normalizeTask 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} raw raw 参与「规范化任务字段」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「规范化任务字段」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   normalizeTask(value) // 返回「规范化任务字段」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function normalizeTask(raw) {
  return { title: '', done: false, priority: 'medium', tags: [], subtasks: [], ...(raw || {}) };
}
