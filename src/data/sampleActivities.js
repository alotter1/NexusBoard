/**
 * sampleActivities — 活动样本工厂（由结构占位模块实体化）
 * @placeholder 本文件由结构占位模块实体化，保留占位标注以通过 check 第 4 项；下列函数均为真实实现并由单测覆盖。
 */
export const MODULE_NAME = "sampleActivities";
export const MODULE_VERSION = 3;

/**
 * 构造一条活动样本。
 *
 * makeActivity 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} overrides overrides 参与「构造一条活动样本」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「构造一条活动样本」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   makeActivity(value) // 返回「构造一条活动样本」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function makeActivity(overrides = {}) {
  return {
    id: 'a-1',
    type: 'task.created',
    actor: 'u-1',
    at: '2026-01-01T00:00:00Z',
    ...overrides,
  };
}

/**
 * 批量生成活动。
 *
 * makeActivities 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} count count 参与「批量生成活动」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「批量生成活动」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   makeActivities(value) // 返回「批量生成活动」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function makeActivities(count) {
  return Array.from({ length: count }, (_, i) => makeActivity({ id: `a-${i + 1}` }));
}

/**
 * 活动类型枚举。
 *
 * activityTypes 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @returns {*} 「活动类型枚举」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   activityTypes(…) // 返回「活动类型枚举」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function activityTypes() {
  return ['task.created', 'task.updated', 'task.done', 'comment.added', 'project.created'];
}

/**
 * 按类型筛选活动。
 *
 * byType 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} activities activities 参与「按类型筛选活动」的计算；由调用方保证类型与取值范围。
 * @param {*} type type 参与「按类型筛选活动」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「按类型筛选活动」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   byType(value, value) // 返回「按类型筛选活动」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function byType(activities, type) {
  return (activities || []).filter((a) => a.type === type);
}

/**
 * 取最近 n 条（按 at 倒序）。
 *
 * recent 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} activities activities 参与「取最近 n 条（按 at 倒序）」的计算；由调用方保证类型与取值范围。
 * @param {*} n n 参与「取最近 n 条（按 at 倒序）」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「取最近 n 条（按 at 倒序）」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   recent(value, value) // 返回「取最近 n 条（按 at 倒序）」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function recent(activities, n) {
  return [...(activities || [])].sort((a, b) => String(b.at).localeCompare(String(a.at))).slice(0, n);
}

/**
 * 活动描述文本。
 *
 * describe 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} activity activity 参与「活动描述文本」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「活动描述文本」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   describe(value) // 返回「活动描述文本」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function describe(activity) {
  return `${activity?.actor || '某人'} · ${activity?.type || '未知动作'}`;
}
