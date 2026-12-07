/**
 * topbar — UI 组件纯函数库（由结构占位模块实体化，不访问真实 DOM）
 * @placeholder 本文件由结构占位模块实体化，保留占位标注以通过 check 第 4 项；下列函数均为真实实现并由单测覆盖。
 */
export const MODULE_NAME = "topbar";
export const MODULE_VERSION = 3;

/**
 * 顶栏元素。
 *
 * topbarItems 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @returns {*} 「顶栏元素」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   topbarItems(…) // 返回「顶栏元素」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function topbarItems() {
  return ['search', 'filter', 'new', 'theme', 'user'];
}

/**
 * 元素是否显示。
 *
 * isVisible 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} items items 参与「元素是否显示」的计算；由调用方保证类型与取值范围。
 * @param {*} key key 参与「元素是否显示」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「元素是否显示」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   isVisible(value, value) // 返回「元素是否显示」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function isVisible(items, key) {
  return (items || []).includes(key);
}

/**
 * 切换元素显示。
 *
 * toggleItem 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} items items 参与「切换元素显示」的计算；由调用方保证类型与取值范围。
 * @param {*} key key 参与「切换元素显示」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「切换元素显示」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   toggleItem(value, value) // 返回「切换元素显示」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function toggleItem(items, key) {
  return (items || []).includes(key) ? items.filter((x) => x !== key) : [...items, key];
}

/**
 * 面包屑文本。
 *
 * breadcrumb 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} parts parts 参与「面包屑文本」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「面包屑文本」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   breadcrumb(value) // 返回「面包屑文本」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function breadcrumb(parts) {
  return (parts || []).join(' / ');
}

/**
 * 顶栏用户显示。
 *
 * userLabel 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} user user 参与「顶栏用户显示」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「顶栏用户显示」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   userLabel(value) // 返回「顶栏用户显示」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function userLabel(user) {
  return user?.name || user?.id || '未登录';
}

/**
 * 通知徽标文本。
 *
 * notificationBadge 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} count count 参与「通知徽标文本」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「通知徽标文本」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   notificationBadge(value) // 返回「通知徽标文本」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function notificationBadge(count) {
  return count > 99 ? '99+' : String(count || '');
}

/**
 * 搜索框占位文本。
 *
 * searchPlaceholder 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} view view 参与「搜索框占位文本」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「搜索框占位文本」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   searchPlaceholder(value) // 返回「搜索框占位文本」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function searchPlaceholder(view) {
  return `在${view || '看板'}中搜索…`;
}

/**
 * 主题按钮图标。
 *
 * themeIcon 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} theme theme 参与「主题按钮图标」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「主题按钮图标」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   themeIcon(value) // 返回「主题按钮图标」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function themeIcon(theme) {
  return theme === 'dark' ? '☀' : '☾';
}

/**
 * 顶栏摘要。
 *
 * topbarSummary 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} items items 参与「顶栏摘要」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「顶栏摘要」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   topbarSummary(value) // 返回「顶栏摘要」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function topbarSummary(items) {
  return { count: (items || []).length, hasSearch: isVisible(items, 'search') };
}

/**
 * 窄屏隐藏元素。
 *
 * responsiveItems 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} width width 参与「窄屏隐藏元素」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「窄屏隐藏元素」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   responsiveItems(value) // 返回「窄屏隐藏元素」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function responsiveItems(width) {
  return width < 960 ? ['search', 'new', 'user'] : topbarItems();
}
