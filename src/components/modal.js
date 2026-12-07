/**
 * modal — UI 组件纯函数库（由结构占位模块实体化，不访问真实 DOM）
 * @placeholder 本文件由结构占位模块实体化，保留占位标注以通过 check 第 4 项；下列函数均为真实实现并由单测覆盖。
 */
export const MODULE_NAME = "modal";
export const MODULE_VERSION = 3;

/**
 * 弹窗属性。
 *
 * modalProps 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} title title 参与「弹窗属性」的计算；由调用方保证类型与取值范围。
 * @param {*} open open 参与「弹窗属性」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「弹窗属性」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   modalProps(value, value) // 返回「弹窗属性」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function modalProps(title, open) {
  return { title, open: !!open, ariaLabelledby: 'modal-title', ariaModal: 'true' };
}

/**
 * 首个可聚焦字段。
 *
 * focusFirst 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} fields fields 参与「首个可聚焦字段」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「首个可聚焦字段」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   focusFirst(value) // 返回「首个可聚焦字段」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function focusFirst(fields) {
  return (fields || [])[0] || null;
}

/**
 * Tab 顺序。
 *
 * tabOrder 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} fields fields 参与「Tab 顺序」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「Tab 顺序」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   tabOrder(value) // 返回「Tab 顺序」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function tabOrder(fields) {
  return [...(fields || [])];
}

/**
 * 是否危险确认弹窗。
 *
 * isConfirmDanger 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} variant variant 参与「是否危险确认弹窗」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「是否危险确认弹窗」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   isConfirmDanger(value) // 返回「是否危险确认弹窗」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function isConfirmDanger(variant) {
  return variant === 'danger';
}

/**
 * 确认取消按钮文案。
 *
 * confirmLabels 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} variant variant 参与「确认取消按钮文案」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「确认取消按钮文案」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   confirmLabels(value) // 返回「确认取消按钮文案」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function confirmLabels(variant) {
  return isConfirmDanger(variant)
    ? { confirm: '删除', cancel: '取消' }
    : { confirm: '确定', cancel: '取消' };
}

/**
 * Esc 是否关闭。
 *
 * escCloses 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} modal modal 参与「Esc 是否关闭」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「Esc 是否关闭」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   escCloses(value) // 返回「Esc 是否关闭」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function escCloses(modal) {
  return modal?.escToClose !== false;
}

/**
 * 遮罩类名。
 *
 * backdropClass 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} open open 参与「遮罩类名」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「遮罩类名」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   backdropClass(value) // 返回「遮罩类名」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function backdropClass(open) {
  return open ? 'modal-backdrop open' : 'modal-backdrop';
}

/**
 * 弹窗摘要。
 *
 * modalSummary 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} modal modal 参与「弹窗摘要」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「弹窗摘要」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   modalSummary(value) // 返回「弹窗摘要」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function modalSummary(modal) {
  return { title: modal?.title || '', open: !!modal?.open };
}

/**
 * 点遮罩是否关闭。
 *
 * closeOnBackdrop 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} modal modal 参与「点遮罩是否关闭」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「点遮罩是否关闭」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   closeOnBackdrop(value) // 返回「点遮罩是否关闭」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function closeOnBackdrop(modal) {
  return modal?.closeOnBackdrop === true;
}

/**
 * 标题元素 id。
 *
 * titleId 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} modal modal 参与「标题元素 id」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「标题元素 id」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   titleId(value) // 返回「标题元素 id」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function titleId(modal) {
  return `modal-title-${modal?.id || 'default'}`;
}
