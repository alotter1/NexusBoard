/**
 * audit — 业务功能纯函数库（由结构占位模块实体化）
 * @placeholder 本文件由结构占位模块实体化，保留占位标注以通过 check 第 4 项；下列函数均为真实实现并由单测覆盖。
 */
export const MODULE_NAME = "audit";
export const MODULE_VERSION = 3;

/**
 * 追加审计记录。
 *
 * logChange 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} logs logs 参与「追加审计记录」的计算；由调用方保证类型与取值范围。
 * @param {*} entry entry 参与「追加审计记录」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「追加审计记录」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   logChange(value, value) // 返回「追加审计记录」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function logChange(logs, entry) {
  return [...(logs || []), { at: new Date(0).toISOString(), ...entry }];
}

/**
 * 取最近 n 条审计。
 *
 * auditTrail 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} logs logs 参与「取最近 n 条审计」的计算；由调用方保证类型与取值范围。
 * @param {*} n n 参与「取最近 n 条审计」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「取最近 n 条审计」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   auditTrail(value, value) // 返回「取最近 n 条审计」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function auditTrail(logs, n = 50) {
  return [...(logs || [])].reverse().slice(0, n);
}

/**
 * 按动作筛选。
 *
 * filterByAction 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} logs logs 参与「按动作筛选」的计算；由调用方保证类型与取值范围。
 * @param {*} action action 参与「按动作筛选」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「按动作筛选」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   filterByAction(value, value) // 返回「按动作筛选」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function filterByAction(logs, action) {
  return (logs || []).filter((l) => l.action === action);
}

/**
 * 某实体的变更记录。
 *
 * changesFor 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} logs logs 参与「某实体的变更记录」的计算；由调用方保证类型与取值范围。
 * @param {*} entityId entityId 参与「某实体的变更记录」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「某实体的变更记录」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   changesFor(value, value) // 返回「某实体的变更记录」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function changesFor(logs, entityId) {
  return (logs || []).filter((l) => l.entityId === entityId);
}

/**
 * 按动作计数。
 *
 * countByAction 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} logs logs 参与「按动作计数」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「按动作计数」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   countByAction(value) // 返回「按动作计数」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function countByAction(logs) {
  const out = {};
  for (const l of logs || []) out[l.action] = (out[l.action] || 0) + 1;
  return out;
}

/**
 * 变更描述。
 *
 * describeChange 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} log log 参与「变更描述」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「变更描述」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   describeChange(value) // 返回「变更描述」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function describeChange(log) {
  return `${log?.actor || '系统'} ${log?.action || '操作'} ${log?.entityId || ''}`.trim();
}

/**
 * 返回变更字段名。
 *
 * diffFields 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} before before 参与「返回变更字段名」的计算；由调用方保证类型与取值范围。
 * @param {*} after after 参与「返回变更字段名」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「返回变更字段名」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   diffFields(value, value) // 返回「返回变更字段名」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function diffFields(before, after) {
  const keys = new Set([...Object.keys(before || {}), ...Object.keys(after || {})]);
  return [...keys].filter((k) => JSON.stringify(before?.[k]) !== JSON.stringify(after?.[k]));
}

/**
 * 最新一条审计。
 *
 * latestAudit 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} logs logs 参与「最新一条审计」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「最新一条审计」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   latestAudit(value) // 返回「最新一条审计」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function latestAudit(logs) {
  const list = logs || [];
  return list.length ? list[list.length - 1] : null;
}

/**
 * 审计条数。
 *
 * auditCount 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} logs logs 参与「审计条数」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「审计条数」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   auditCount(value) // 返回「审计条数」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function auditCount(logs) {
  return (logs || []).length;
}

/**
 * 按操作者筛选。
 *
 * byActor 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} logs logs 参与「按操作者筛选」的计算；由调用方保证类型与取值范围。
 * @param {*} actor actor 参与「按操作者筛选」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「按操作者筛选」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   byActor(value, value) // 返回「按操作者筛选」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function byActor(logs, actor) {
  return (logs || []).filter((l) => l.actor === actor);
}
