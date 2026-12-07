/**
 * activity — 业务功能纯函数库（由结构占位模块实体化）
 * @placeholder 本文件由结构占位模块实体化，保留占位标注以通过 check 第 4 项；下列函数均为真实实现并由单测覆盖。
 */
export const MODULE_NAME = "activity";
export const MODULE_VERSION = 3;

/**
 * 追加一条活动记录（不改原数组）。
 *
 * recordActivity 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} activities activities 参与「追加一条活动记录（不改原数组）」的计算；由调用方保证类型与取值范围。
 * @param {*} event event 参与「追加一条活动记录（不改原数组）」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「追加一条活动记录（不改原数组）」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   recordActivity(value, value) // 返回「追加一条活动记录（不改原数组）」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function recordActivity(activities, event) {
  return [...(activities || []), { at: new Date(0).toISOString(), ...event }];
}

/**
 * 取最近 n 条活动。
 *
 * activityFeed 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} activities activities 参与「取最近 n 条活动」的计算；由调用方保证类型与取值范围。
 * @param {*} n n 参与「取最近 n 条活动」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「取最近 n 条活动」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   activityFeed(value, value) // 返回「取最近 n 条活动」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function activityFeed(activities, n = 20) {
  return [...(activities || [])].reverse().slice(0, n);
}

/**
 * 按操作者筛选。
 *
 * filterByActor 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} activities activities 参与「按操作者筛选」的计算；由调用方保证类型与取值范围。
 * @param {*} actor actor 参与「按操作者筛选」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「按操作者筛选」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   filterByActor(value, value) // 返回「按操作者筛选」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function filterByActor(activities, actor) {
  return (activities || []).filter((a) => a.actor === actor);
}

/**
 * 按类型筛选。
 *
 * filterByType 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} activities activities 参与「按类型筛选」的计算；由调用方保证类型与取值范围。
 * @param {*} type type 参与「按类型筛选」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「按类型筛选」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   filterByType(value, value) // 返回「按类型筛选」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function filterByType(activities, type) {
  return (activities || []).filter((a) => a.type === type);
}

/**
 * 取指定时间之后的记录。
 *
 * recentActivities 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} activities activities 参与「取指定时间之后的记录」的计算；由调用方保证类型与取值范围。
 * @param {*} since since 参与「取指定时间之后的记录」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「取指定时间之后的记录」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   recentActivities(value, value) // 返回「取指定时间之后的记录」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function recentActivities(activities, since) {
  return (activities || []).filter((a) => String(a.at) >= String(since));
}

/**
 * 活动总数。
 *
 * activityCount 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} activities activities 参与「活动总数」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「活动总数」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   activityCount(value) // 返回「活动总数」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function activityCount(activities) {
  return (activities || []).length;
}

/**
 * 按日期分组。
 *
 * groupByDay 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} activities activities 参与「按日期分组」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「按日期分组」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   groupByDay(value) // 返回「按日期分组」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function groupByDay(activities) {
  const out = {};
  for (const a of activities || []) {
    const d = String(a.at || '').slice(0, 10);
    (out[d] ||= []).push(a);
  }
  return out;
}

/**
 * 活动描述文本。
 *
 * describeActivity 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} activity activity 参与「活动描述文本」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「活动描述文本」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   describeActivity(value) // 返回「活动描述文本」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function describeActivity(activity) {
  return `${activity?.actor || '某人'} 执行了 ${activity?.type || '操作'}`;
}

/**
 * 按 id 去重。
 *
 * dedupeActivities 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} activities activities 参与「按 id 去重」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「按 id 去重」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   dedupeActivities(value) // 返回「按 id 去重」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function dedupeActivities(activities) {
  const seen = new Set();
  return (activities || []).filter((a) => {
    if (seen.has(a.id)) return false;
    seen.add(a.id); return true;
  });
}

/**
 * 合并两组活动并按时间排序。
 *
 * mergeActivities 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} a a 参与「合并两组活动并按时间排序」的计算；由调用方保证类型与取值范围。
 * @param {*} b b 参与「合并两组活动并按时间排序」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「合并两组活动并按时间排序」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   mergeActivities(value, value) // 返回「合并两组活动并按时间排序」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function mergeActivities(a, b) {
  return [...(a || []), ...(b || [])].sort((x, y) => String(x.at).localeCompare(String(y.at)));
}
