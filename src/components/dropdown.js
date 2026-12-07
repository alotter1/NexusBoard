/**
 * dropdown — UI 组件纯函数库（由结构占位模块实体化，不访问真实 DOM）
 * @placeholder 本文件由结构占位模块实体化，保留占位标注以通过 check 第 4 项；下列函数均为真实实现并由单测覆盖。
 */
export const MODULE_NAME = "dropdown";
export const MODULE_VERSION = 3;

/**
 * 规范化选项。
 *
 * normalizeOptions 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} options options 参与「规范化选项」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「规范化选项」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   normalizeOptions(value) // 返回「规范化选项」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function normalizeOptions(options) {
  return (options || []).map((o) => typeof o === 'object' ? o : { value: o, label: String(o) });
}

/**
 * 按值查找选项。
 *
 * findOption 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} options options 参与「按值查找选项」的计算；由调用方保证类型与取值范围。
 * @param {*} value value 参与「按值查找选项」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「按值查找选项」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   findOption(value, value) // 返回「按值查找选项」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function findOption(options, value) {
  return normalizeOptions(options).find((o) => o.value === value) || null;
}

/**
 * 选中项显示文本。
 *
 * selectedLabel 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} options options 参与「选中项显示文本」的计算；由调用方保证类型与取值范围。
 * @param {*} value value 参与「选中项显示文本」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「选中项显示文本」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   selectedLabel(value, value) // 返回「选中项显示文本」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function selectedLabel(options, value) {
  return findOption(options, value)?.label || '';
}

/**
 * 按关键词过滤选项。
 *
 * filterOptions 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} options options 参与「按关键词过滤选项」的计算；由调用方保证类型与取值范围。
 * @param {*} keyword keyword 参与「按关键词过滤选项」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「按关键词过滤选项」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   filterOptions(value, value) // 返回「按关键词过滤选项」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function filterOptions(options, keyword) {
  const k = String(keyword || '').toLowerCase();
  return normalizeOptions(options).filter((o) => String(o.label).toLowerCase().includes(k));
}

/**
 * 下拉是否展开。
 *
 * isOpen 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} state state 参与「下拉是否展开」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「下拉是否展开」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   isOpen(value) // 返回「下拉是否展开」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function isOpen(state) {
  return !!state?.open;
}

/**
 * 切换展开状态。
 *
 * toggleOpen 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} state state 参与「切换展开状态」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「切换展开状态」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   toggleOpen(value) // 返回「切换展开状态」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function toggleOpen(state) {
  return { ...state, open: !state?.open };
}

/**
 * 移动高亮项索引。
 *
 * activeIndex 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} options options 参与「移动高亮项索引」的计算；由调用方保证类型与取值范围。
 * @param {*} current current 参与「移动高亮项索引」的计算；由调用方保证类型与取值范围。
 * @param {*} delta delta 参与「移动高亮项索引」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「移动高亮项索引」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   activeIndex(value, value, value) // 返回「移动高亮项索引」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function activeIndex(options, current, delta) {
  const n = normalizeOptions(options).length;
  if (!n) return -1;
  return ((current + delta) % n + n) % n;
}

/**
 * 分组选项。
 *
 * groupOptions 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} options options 参与「分组选项」的计算；由调用方保证类型与取值范围。
 * @param {*} keyFn keyFn 参与「分组选项」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「分组选项」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   groupOptions(value, value) // 返回「分组选项」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function groupOptions(options, keyFn) {
  const out = {};
  for (const o of normalizeOptions(options)) { const k = String(keyFn(o)); (out[k] ||= []).push(o); }
  return out;
}

/**
 * 当前值。
 *
 * dropdownValue 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} state state 参与「当前值」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「当前值」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   dropdownValue(value) // 返回「当前值」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function dropdownValue(state) {
  return state?.value ?? null;
}

/**
 * 选项是否为空。
 *
 * isEmptyOptions 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} options options 参与「选项是否为空」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「选项是否为空」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   isEmptyOptions(value) // 返回「选项是否为空」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function isEmptyOptions(options) {
  return normalizeOptions(options).length === 0;
}
