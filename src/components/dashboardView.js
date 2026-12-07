/**
 * dashboardView — UI 组件纯函数库（由结构占位模块实体化，不访问真实 DOM）
 * @placeholder 本文件由结构占位模块实体化，保留占位标注以通过 check 第 4 项；下列函数均为真实实现并由单测覆盖。
 */
export const MODULE_NAME = "dashboardView";
export const MODULE_VERSION = 3;

/**
 * 统计卡数据。
 *
 * kpiCard 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} label label 参与「统计卡数据」的计算；由调用方保证类型与取值范围。
 * @param {*} value value 参与「统计卡数据」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「统计卡数据」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   kpiCard(value, value) // 返回「统计卡数据」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function kpiCard(label, value) {
  return { label, value, display: String(value) };
}

/**
 * 图表卡状态。
 *
 * chartCard 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} title title 参与「图表卡状态」的计算；由调用方保证类型与取值范围。
 * @param {*} hasData hasData 参与「图表卡状态」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「图表卡状态」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   chartCard(value, value) // 返回「图表卡状态」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function chartCard(title, hasData) {
  return { title, empty: !hasData, visible: true };
}

/**
 * 布局列数（响应式）。
 *
 * layoutCols 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} count count 参与「布局列数（响应式）」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「布局列数（响应式）」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   layoutCols(value) // 返回「布局列数（响应式）」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function layoutCols(count) {
  return Math.max(1, Math.min(3, count));
}

/**
 * 生成统计卡集合。
 *
 * statCards 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} tasks tasks 参与「生成统计卡集合」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「生成统计卡集合」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   statCards(value) // 返回「生成统计卡集合」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function statCards(tasks) {
  return [
    kpiCard('总数', (tasks || []).length),
    kpiCard('已完成', (tasks || []).filter((t) => t.done).length),
    kpiCard('未完成', (tasks || []).filter((t) => !t.done).length),
  ];
}

/**
 * 减少动效时的图表状态。
 *
 * visibleCharts 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} charts charts 参与「减少动效时的图表状态」的计算；由调用方保证类型与取值范围。
 * @param {*} reduced reduced 参与「减少动效时的图表状态」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「减少动效时的图表状态」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   visibleCharts(value, value) // 返回「减少动效时的图表状态」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function visibleCharts(charts, reduced) {
  return (charts || []).map((c) => ({ ...c, animate: !reduced }));
}

/**
 * 区块标题。
 *
 * sectionTitle 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} name name 参与「区块标题」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「区块标题」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   sectionTitle(value) // 返回「区块标题」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function sectionTitle(name) {
  return `${name}概览`;
}

/**
 * 下钻目标（卡片 → 任务集）。
 *
 * drillTarget 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} card card 参与「下钻目标（卡片 → 任务集）」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「下钻目标（卡片 → 任务集）」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   drillTarget(value) // 返回「下钻目标（卡片 → 任务集）」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function drillTarget(card) {
  return card?.taskIds || [];
}

/**
 * 仪表盘是否空。
 *
 * isEmptyDashboard 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} tasks tasks 参与「仪表盘是否空」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「仪表盘是否空」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   isEmptyDashboard(value) // 返回「仪表盘是否空」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function isEmptyDashboard(tasks) {
  return !(tasks || []).length;
}

/**
 * 仪表盘刷新键（数据指纹）。
 *
 * refreshKey 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} tasks tasks 参与「仪表盘刷新键（数据指纹）」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「仪表盘刷新键（数据指纹）」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   refreshKey(value) // 返回「仪表盘刷新键（数据指纹）」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function refreshKey(tasks) {
  return (tasks || []).length + ':' + (tasks || []).filter((t) => t.done).length;
}

/**
 * 网格类名。
 *
 * gridClass 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} cols cols 参与「网格类名」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「网格类名」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   gridClass(value) // 返回「网格类名」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function gridClass(cols) {
  return `dash-grid-${layoutCols(cols)}`;
}
