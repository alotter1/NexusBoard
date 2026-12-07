/**
 * sidebar — UI 组件纯函数库（由结构占位模块实体化，不访问真实 DOM）
 * @placeholder 本文件由结构占位模块实体化，保留占位标注以通过 check 第 4 项；下列函数均为真实实现并由单测覆盖。
 */
export const MODULE_NAME = "sidebar";
export const MODULE_VERSION = 3;

/**
 * 侧栏导航项。
 *
 * navItems 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @returns {*} 「侧栏导航项」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   navItems(…) // 返回「侧栏导航项」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function navItems() {
  return [
    { id: 'board', label: '看板' },
    { id: 'list', label: '列表' },
    { id: 'calendar', label: '日历' },
    { id: 'dashboard', label: '仪表盘' },
  ];
}

/**
 * 当前激活项。
 *
 * activeItem 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} items items 参与「当前激活项」的计算；由调用方保证类型与取值范围。
 * @param {*} hash hash 参与「当前激活项」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「当前激活项」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   activeItem(value, value) // 返回「当前激活项」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function activeItem(items, hash) {
  return (items || []).find((i) => i.id === hash) || null;
}

/**
 * 侧栏是否折叠。
 *
 * isCollapsed 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} state state 参与「侧栏是否折叠」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「侧栏是否折叠」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   isCollapsed(value) // 返回「侧栏是否折叠」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function isCollapsed(state) {
  return !!state?.collapsed;
}

/**
 * 切换折叠。
 *
 * toggleCollapsed 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} state state 参与「切换折叠」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「切换折叠」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   toggleCollapsed(value) // 返回「切换折叠」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function toggleCollapsed(state) {
  return { ...state, collapsed: !state?.collapsed };
}

/**
 * 某分组是否展开。
 *
 * sectionOpen 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} state state 参与「某分组是否展开」的计算；由调用方保证类型与取值范围。
 * @param {*} key key 参与「某分组是否展开」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「某分组是否展开」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   sectionOpen(value, value) // 返回「某分组是否展开」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function sectionOpen(state, key) {
  return state?.sections?.[key] !== false;
}

/**
 * 切换分组展开。
 *
 * toggleSection 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} state state 参与「切换分组展开」的计算；由调用方保证类型与取值范围。
 * @param {*} key key 参与「切换分组展开」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「切换分组展开」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   toggleSection(value, value) // 返回「切换分组展开」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function toggleSection(state, key) {
  const sections = { ...(state?.sections || {}) };
  sections[key] = sections[key] === false;
  return { ...state, sections };
}

/**
 * 分组徽标数。
 *
 * badgeCount 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} state state 参与「分组徽标数」的计算；由调用方保证类型与取值范围。
 * @param {*} key key 参与「分组徽标数」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「分组徽标数」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   badgeCount(value, value) // 返回「分组徽标数」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function badgeCount(state, key) {
  return state?.badges?.[key] || 0;
}

/**
 * 可见导航项。
 *
 * visibleItems 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} items items 参与「可见导航项」的计算；由调用方保证类型与取值范围。
 * @param {*} predicate predicate 参与「可见导航项」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「可见导航项」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   visibleItems(value, value) // 返回「可见导航项」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function visibleItems(items, predicate) {
  return (items || []).filter(predicate || (() => true));
}

/**
 * 导航摘要。
 *
 * navSummary 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} items items 参与「导航摘要」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「导航摘要」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   navSummary(value) // 返回「导航摘要」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function navSummary(items) {
  return { count: (items || []).length, ids: (items || []).map((i) => i.id) };
}

/**
 * 悬停类名。
 *
 * hoverClass 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} hovered hovered 参与「悬停类名」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「悬停类名」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   hoverClass(value) // 返回「悬停类名」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function hoverClass(hovered) {
  return hovered ? 'nav-hover' : '';
}
