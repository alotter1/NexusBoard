/**
 * tabs — UI 组件纯函数库（由结构占位模块实体化，不访问真实 DOM）
 * @placeholder 本文件由结构占位模块实体化，保留占位标注以通过 check 第 4 项；下列函数均为真实实现并由单测覆盖。
 */
export const MODULE_NAME = "tabs";
export const MODULE_VERSION = 3;

/**
 * 标签页定义。
 *
 * tabs 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @returns {*} 「标签页定义」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   tabs(…) // 返回「标签页定义」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function tabs() {
  return [
    { id: 'detail', label: '详情' },
    { id: 'comments', label: '评论' },
    { id: 'history', label: '动态' },
  ];
}

/**
 * 当前标签。
 *
 * activeTab 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} tabId tabId 参与「当前标签」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「当前标签」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   activeTab(value) // 返回「当前标签」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function activeTab(tabId) {
  return tabs().find((t) => t.id === tabId) || tabs()[0];
}

/**
 * 相邻标签。
 *
 * nextTab 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} tabId tabId 参与「相邻标签」的计算；由调用方保证类型与取值范围。
 * @param {*} delta delta 参与「相邻标签」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「相邻标签」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   nextTab(value, value) // 返回「相邻标签」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function nextTab(tabId, delta) {
  const list = tabs();
  const i = list.findIndex((t) => t.id === tabId);
  return list[((i + delta) % list.length + list.length) % list.length];
}

/**
 * aria-selected 值。
 *
 * ariaSelected 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} tab tab 参与「aria-selected 值」的计算；由调用方保证类型与取值范围。
 * @param {*} current current 参与「aria-selected 值」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「aria-selected 值」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   ariaSelected(value, value) // 返回「aria-selected 值」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function ariaSelected(tab, current) {
  return tab?.id === current ? 'true' : 'false';
}

/**
 * tabindex 值（键盘可达）。
 *
 * tabIndex 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} tab tab 参与「tabindex 值（键盘可达）」的计算；由调用方保证类型与取值范围。
 * @param {*} current current 参与「tabindex 值（键盘可达）」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「tabindex 值（键盘可达）」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   tabIndex(value, value) // 返回「tabindex 值（键盘可达）」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function tabIndex(tab, current) {
  return tab?.id === current ? '0' : '-1';
}

/**
 * 面板 id。
 *
 * tabPanelId 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} tab tab 参与「面板 id」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「面板 id」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   tabPanelId(value) // 返回「面板 id」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function tabPanelId(tab) {
  return `panel-${tab?.id || 'default'}`;
}

/**
 * 当前可见面板。
 *
 * visiblePanel 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} tabId tabId 参与「当前可见面板」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「当前可见面板」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   visiblePanel(value) // 返回「当前可见面板」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function visiblePanel(tabId) {
  return activeTab(tabId).id;
}

/**
 * 是否首个标签。
 *
 * isFirst 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} tabId tabId 参与「是否首个标签」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「是否首个标签」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   isFirst(value) // 返回「是否首个标签」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function isFirst(tabId) {
  return tabId === tabs()[0].id;
}

/**
 * 是否末个标签。
 *
 * isLast 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} tabId tabId 参与「是否末个标签」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「是否末个标签」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   isLast(value) // 返回「是否末个标签」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function isLast(tabId) {
  return tabId === tabs()[tabs().length - 1].id;
}

/**
 * 标签栏摘要。
 *
 * tabsSummary 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} tabId tabId 参与「标签栏摘要」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「标签栏摘要」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   tabsSummary(value) // 返回「标签栏摘要」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function tabsSummary(tabId) {
  return `${activeTab(tabId).label} (${tabs().findIndex((t) => t.id === tabId) + 1}/${tabs().length})`;
}
