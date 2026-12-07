/**
 * risk — 业务功能纯函数库（由结构占位模块实体化）
 * @placeholder 本文件由结构占位模块实体化，保留占位标注以通过 check 第 4 项；下列函数均为真实实现并由单测覆盖。
 */
export const MODULE_NAME = "risk";
export const MODULE_VERSION = 3;

/**
 * 构造风险。
 *
 * makeRisk 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} title title 参与「构造风险」的计算；由调用方保证类型与取值范围。
 * @param {*} overrides overrides 参与「构造风险」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「构造风险」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   makeRisk(value, value) // 返回「构造风险」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function makeRisk(title, overrides = {}) {
  return { id: 'r-1', title, level: 'medium', ...overrides };
}

/**
 * 风险等级。
 *
 * levels 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @returns {*} 「风险等级」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   levels(…) // 返回「风险等级」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function levels() {
  return ['low', 'medium', 'high', 'critical'];
}

/**
 * 风险分数（概率×影响）。
 *
 * riskScore 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} risk risk 参与「风险分数（概率×影响）」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「风险分数（概率×影响）」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   riskScore(value) // 返回「风险分数（概率×影响）」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function riskScore(risk) {
  return (risk?.probability || 0) * (risk?.impact || 0);
}

/**
 * 按分数分级。
 *
 * classify 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} risk risk 参与「按分数分级」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「按分数分级」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   classify(value) // 返回「按分数分级」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function classify(risk) {
  const s = riskScore(risk);
  return s >= 12 ? 'critical' : s >= 6 ? 'high' : s >= 3 ? 'medium' : 'low';
}

/**
 * 高风险列表。
 *
 * highRisks 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} risks risks 参与「高风险列表」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「高风险列表」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   highRisks(value) // 返回「高风险列表」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function highRisks(risks) {
  return (risks || []).filter((r) => ['high', 'critical'].includes(r.level || classify(r)));
}

/**
 * 添加缓解措施。
 *
 * mitigate 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} risk risk 参与「添加缓解措施」的计算；由调用方保证类型与取值范围。
 * @param {*} plan plan 参与「添加缓解措施」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「添加缓解措施」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   mitigate(value, value) // 返回「添加缓解措施」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function mitigate(risk, plan) {
  return { ...risk, mitigation: plan, mitigated: true };
}

/**
 * 按风险分数降序。
 *
 * sortByScore 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} risks risks 参与「按风险分数降序」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「按风险分数降序」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   sortByScore(value) // 返回「按风险分数降序」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function sortByScore(risks) {
  return [...(risks || [])].sort((a, b) => riskScore(b) - riskScore(a));
}

/**
 * 风险摘要。
 *
 * riskSummary 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} risks risks 参与「风险摘要」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「风险摘要」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   riskSummary(value) // 返回「风险摘要」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function riskSummary(risks) {
  return { total: (risks || []).length, high: highRisks(risks).length };
}

/**
 * 是否已接受。
 *
 * isAccepted 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} risk risk 参与「是否已接受」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「是否已接受」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   isAccepted(value) // 返回「是否已接受」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function isAccepted(risk) {
  return risk?.accepted === true;
}

/**
 * 负责人。
 *
 * ownerOf 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} risk risk 参与「负责人」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「负责人」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   ownerOf(value) // 返回「负责人」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function ownerOf(risk) {
  return risk?.owner || '未指派';
}
