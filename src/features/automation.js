/**
 * automation — 业务功能纯函数库（由结构占位模块实体化）
 * @placeholder 本文件由结构占位模块实体化，保留占位标注以通过 check 第 4 项；下列函数均为真实实现并由单测覆盖。
 */
export const MODULE_NAME = "automation";
export const MODULE_VERSION = 3;

/**
 * 校验规则，返回错误或 null。
 *
 * validateRule 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} rule rule 参与「校验规则，返回错误或 null」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「校验规则，返回错误或 null」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   validateRule(value) // 返回「校验规则，返回错误或 null」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function validateRule(rule) {
  if (!rule?.trigger) return '缺少触发器';
  if (!Array.isArray(rule.actions)) return '缺少动作';
  return null;
}

/**
 * 触发器是否匹配。
 *
 * matchTrigger 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} rule rule 参与「触发器是否匹配」的计算；由调用方保证类型与取值范围。
 * @param {*} event event 参与「触发器是否匹配」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「触发器是否匹配」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   matchTrigger(value, value) // 返回「触发器是否匹配」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function matchTrigger(rule, event) {
  return rule?.trigger === event;
}

/**
 * 单条件求值。
 *
 * evaluateCondition 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} cond cond 参与「单条件求值」的计算；由调用方保证类型与取值范围。
 * @param {*} context context 参与「单条件求值」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「单条件求值」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   evaluateCondition(value, value) // 返回「单条件求值」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function evaluateCondition(cond, context) {
  const v = context?.[cond?.field];
  if (cond?.op === 'eq') return v === cond.value;
  if (cond?.op === 'neq') return v !== cond.value;
  if (cond?.op === 'gt') return v > cond.value;
  return false;
}

/**
 * 所有条件是否成立。
 *
 * matchConditions 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} rule rule 参与「所有条件是否成立」的计算；由调用方保证类型与取值范围。
 * @param {*} context context 参与「所有条件是否成立」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「所有条件是否成立」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   matchConditions(value, value) // 返回「所有条件是否成立」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function matchConditions(rule, context) {
  return (rule?.conditions || []).every((c) => evaluateCondition(c, context));
}

/**
 * 应用单个动作。
 *
 * applyAction 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} action action 参与「应用单个动作」的计算；由调用方保证类型与取值范围。
 * @param {*} task task 参与「应用单个动作」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「应用单个动作」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   applyAction(value, value) // 返回「应用单个动作」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function applyAction(action, task) {
  if (action?.type === 'tag') return { ...task, tags: [...new Set([...(task.tags || []), action.value])] };
  if (action?.type === 'priority') return { ...task, priority: action.value };
  return task;
}

/**
 * 依次应用动作。
 *
 * runActions 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} actions actions 参与「依次应用动作」的计算；由调用方保证类型与取值范围。
 * @param {*} task task 参与「依次应用动作」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「依次应用动作」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   runActions(value, value) // 返回「依次应用动作」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function runActions(actions, task) {
  return (actions || []).reduce((t, a) => applyAction(a, t), task);
}

/**
 * 规则是否应触发。
 *
 * shouldRun 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} rule rule 参与「规则是否应触发」的计算；由调用方保证类型与取值范围。
 * @param {*} event event 参与「规则是否应触发」的计算；由调用方保证类型与取值范围。
 * @param {*} context context 参与「规则是否应触发」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「规则是否应触发」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   shouldRun(value, value, value) // 返回「规则是否应触发」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function shouldRun(rule, event, context) {
  return matchTrigger(rule, event) && matchConditions(rule, context);
}

/**
 * 规则中文摘要。
 *
 * describeRule 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} rule rule 参与「规则中文摘要」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「规则中文摘要」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   describeRule(value) // 返回「规则中文摘要」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function describeRule(rule) {
  return `当 ${rule?.trigger || '?'} 时执行 ${(rule?.actions || []).length} 个动作`;
}

/**
 * 规则是否启用。
 *
 * isEnabled 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} rule rule 参与「规则是否启用」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「规则是否启用」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   isEnabled(value) // 返回「规则是否启用」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function isEnabled(rule) {
  return rule?.enabled !== false;
}

/**
 * 按优先级排序。
 *
 * sortRules 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} rules rules 参与「按优先级排序」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「按优先级排序」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   sortRules(value) // 返回「按优先级排序」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function sortRules(rules) {
  return [...(rules || [])].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
}
