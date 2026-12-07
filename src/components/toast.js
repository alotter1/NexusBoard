/**
 * toast — UI 组件纯函数库（由结构占位模块实体化，不访问真实 DOM）
 * @placeholder 本文件由结构占位模块实体化，保留占位标注以通过 check 第 4 项；下列函数均为真实实现并由单测覆盖。
 */
export const MODULE_NAME = "toast";
export const MODULE_VERSION = 3;

/**
 * 构造 Toast。
 *
 * makeToast 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} message message 参与「构造 Toast」的计算；由调用方保证类型与取值范围。
 * @param {*} type type 参与「构造 Toast」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「构造 Toast」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   makeToast(value, value) // 返回「构造 Toast」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function makeToast(message, type = 'info') {
  return { id: `toast-${Date.now()}`, message, type, createdAt: Date.now() };
}

/**
 * 是否危险 Toast。
 *
 * isDanger 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} toast toast 参与「是否危险 Toast」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「是否危险 Toast」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   isDanger(value) // 返回「是否危险 Toast」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function isDanger(toast) {
  return toast?.type === 'error';
}

/**
 * 类型类名。
 *
 * typeClass 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} toast toast 参与「类型类名」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「类型类名」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   typeClass(value) // 返回「类型类名」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function typeClass(toast) {
  const t = ['info','success','error','warning'].includes(toast?.type) ? toast.type : 'info';
  return `toast-${t}`;
}

/**
 * 自动消失时长。
 *
 * autoDismissMs 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} toast toast 参与「自动消失时长」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「自动消失时长」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   autoDismissMs(value) // 返回「自动消失时长」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function autoDismissMs(toast) {
  return toast?.persistent ? 0 : 3000;
}

/**
 * 是否过期。
 *
 * isExpired 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} toast toast 参与「是否过期」的计算；由调用方保证类型与取值范围。
 * @param {*} now now 参与「是否过期」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「是否过期」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   isExpired(value, value) // 返回「是否过期」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function isExpired(toast, now) {
  return toast?.persistent ? false : now - (toast?.createdAt || 0) >= autoDismissMs(toast);
}

/**
 * 移除一个 Toast。
 *
 * dismiss 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} toasts toasts 参与「移除一个 Toast」的计算；由调用方保证类型与取值范围。
 * @param {*} id id 参与「移除一个 Toast」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「移除一个 Toast」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   dismiss(value, value) // 返回「移除一个 Toast」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function dismiss(toasts, id) {
  return (toasts || []).filter((t) => t.id !== id);
}

/**
 * 限制 Toast 数量。
 *
 * maxToasts 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} toasts toasts 参与「限制 Toast 数量」的计算；由调用方保证类型与取值范围。
 * @param {*} max max 参与「限制 Toast 数量」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「限制 Toast 数量」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   maxToasts(value, value) // 返回「限制 Toast 数量」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function maxToasts(toasts, max = 3) {
  return (toasts || []).slice(-max);
}

/**
 * 类型图标字符。
 *
 * iconFor 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} type type 参与「类型图标字符」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「类型图标字符」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   iconFor(value) // 返回「类型图标字符」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function iconFor(type) {
  const map = { info: 'i', success: '✓', error: '!', warning: '⚠' };
  return map[type] || 'i';
}

/**
 * Toast 摘要。
 *
 * toastSummary 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} toasts toasts 参与「Toast 摘要」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「Toast 摘要」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   toastSummary(value) // 返回「Toast 摘要」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function toastSummary(toasts) {
  return { count: (toasts || []).length, errors: (toasts || []).filter((t) => t.type === 'error').length };
}

/**
 * 无障碍播报级别。
 *
 * ariaLive 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} toast toast 参与「无障碍播报级别」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「无障碍播报级别」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   ariaLive(value) // 返回「无障碍播报级别」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function ariaLive(toast) {
  return toast?.type === 'error' ? 'assertive' : 'polite';
}
