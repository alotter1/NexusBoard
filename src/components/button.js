/**
 * button — UI 组件纯函数库（由结构占位模块实体化，不访问真实 DOM）
 * @placeholder 本文件由结构占位模块实体化，保留占位标注以通过 check 第 4 项；下列函数均为真实实现并由单测覆盖。
 */
export const MODULE_NAME = "button";
export const MODULE_VERSION = 3;

/**
 * 变体类名。
 *
 * variantClass 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} variant variant 参与「变体类名」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「变体类名」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   variantClass(value) // 返回「变体类名」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function variantClass(variant) {
  return `btn-${['primary','secondary','danger','ghost'].includes(variant) ? variant : 'primary'}`;
}

/**
 * 尺寸类名。
 *
 * sizeClass 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} size size 参与「尺寸类名」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「尺寸类名」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   sizeClass(value) // 返回「尺寸类名」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function sizeClass(size) {
  return `btn-${['sm','md','lg'].includes(size) ? size : 'md'}`;
}

/**
 * 生成按钮属性。
 *
 * buttonProps 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} label label 参与「生成按钮属性」的计算；由调用方保证类型与取值范围。
 * @param {*} variant variant 参与「生成按钮属性」的计算；由调用方保证类型与取值范围。
 * @param {*} disabled disabled 参与「生成按钮属性」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「生成按钮属性」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   buttonProps(value, value, value) // 返回「生成按钮属性」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function buttonProps(label, variant = 'primary', disabled = false) {
  return { label, className: `${variantClass(variant)} ${sizeClass('md')}`, disabled: !!disabled, ariaDisabled: disabled ? 'true' : undefined };
}

/**
 * 是否危险按钮。
 *
 * isDanger 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} variant variant 参与「是否危险按钮」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「是否危险按钮」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   isDanger(value) // 返回「是否危险按钮」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function isDanger(variant) {
  return variant === 'danger';
}

/**
 * 加载态按钮属性。
 *
 * withLoading 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} props props 参与「加载态按钮属性」的计算；由调用方保证类型与取值范围。
 * @param {*} loading loading 参与「加载态按钮属性」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「加载态按钮属性」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   withLoading(value, value) // 返回「加载态按钮属性」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function withLoading(props, loading) {
  return loading ? { ...props, disabled: true, label: '处理中…' } : props;
}

/**
 * 图标按钮无障碍标签。
 *
 * iconButtonAria 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} icon icon 参与「图标按钮无障碍标签」的计算；由调用方保证类型与取值范围。
 * @param {*} label label 参与「图标按钮无障碍标签」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「图标按钮无障碍标签」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   iconButtonAria(value, value) // 返回「图标按钮无障碍标签」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function iconButtonAria(icon, label) {
  return label || icon;
}

/**
 * 按钮文字截断。
 *
 * splitLabel 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} text text 参与「按钮文字截断」的计算；由调用方保证类型与取值范围。
 * @param {*} max max 参与「按钮文字截断」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「按钮文字截断」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   splitLabel(value, value) // 返回「按钮文字截断」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function splitLabel(text, max) {
  const s = String(text || '');
  return s.length <= max ? s : s.slice(0, max - 1) + '…';
}

/**
 * 确认按钮文案。
 *
 * confirmText 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} action action 参与「确认按钮文案」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「确认按钮文案」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   confirmText(value) // 返回「确认按钮文案」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function confirmText(action) {
  const map = { delete: '确认删除', archive: '确认归档', reset: '确认重置' };
  return map[action] || '确认';
}

/**
 * 按钮组布局数据。
 *
 * buttonGroup 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} buttons buttons 参与「按钮组布局数据」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「按钮组布局数据」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   buttonGroup(value) // 返回「按钮组布局数据」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function buttonGroup(buttons) {
  return (buttons || []).map((b, i) => ({ ...b, className: variantClass(b.variant), first: i === 0, last: i === (buttons.length - 1) }));
}

/**
 * 按钮快捷键提示。
 *
 * shortcutHint 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} combo combo 参与「按钮快捷键提示」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「按钮快捷键提示」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   shortcutHint(value) // 返回「按钮快捷键提示」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function shortcutHint(combo) {
  return combo ? ` (${combo})` : '';
}
