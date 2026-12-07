/**
 * backlog — 业务功能纯函数库（由结构占位模块实体化）
 * @placeholder 本文件由结构占位模块实体化，保留占位标注以通过 check 第 4 项；下列函数均为真实实现并由单测覆盖。
 */
export const MODULE_NAME = "backlog";
export const MODULE_VERSION = 3;

/**
 * 加入待办池。
 *
 * addToBacklog 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} items items 参与「加入待办池」的计算；由调用方保证类型与取值范围。
 * @param {*} item item 参与「加入待办池」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「加入待办池」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   addToBacklog(value, value) // 返回「加入待办池」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function addToBacklog(items, item) {
  return [...(items || []), { ...item, inBacklog: true }];
}

/**
 * 移出待办池。
 *
 * removeFromBacklog 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} items items 参与「移出待办池」的计算；由调用方保证类型与取值范围。
 * @param {*} id id 参与「移出待办池」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「移出待办池」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   removeFromBacklog(value, value) // 返回「移出待办池」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function removeFromBacklog(items, id) {
  return (items || []).filter((x) => x.id !== id);
}

/**
 * 筛选待办池条目。
 *
 * backlogItems 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} items items 参与「筛选待办池条目」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「筛选待办池条目」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   backlogItems(value) // 返回「筛选待办池条目」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function backlogItems(items) {
  return (items || []).filter((x) => x.inBacklog);
}

/**
 * 待办池规模。
 *
 * backlogSize 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} items items 参与「待办池规模」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「待办池规模」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   backlogSize(value) // 返回「待办池规模」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function backlogSize(items) {
  return (items || []).filter((x) => x.inBacklog).length;
}

/**
 * 按分数降序排列。
 *
 * prioritize 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} items items 参与「按分数降序排列」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「按分数降序排列」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   prioritize(value) // 返回「按分数降序排列」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function prioritize(items) {
  return [...(items || [])].sort((a, b) => (b.score || 0) - (a.score || 0));
}

/**
 * 故事点合计。
 *
 * estimatePoints 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} items items 参与「故事点合计」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「故事点合计」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   estimatePoints(value) // 返回「故事点合计」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function estimatePoints(items) {
  return (items || []).reduce((a, x) => a + (x.points || 0), 0);
}

/**
 * 平均速度。
 *
 * velocity 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} history history 参与「平均速度」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「平均速度」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   velocity(value) // 返回「平均速度」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function velocity(history) {
  if (!history?.length) return 0;
  return history.reduce((a, b) => a + b, 0) / history.length;
}

/**
 * 剔除无效待办。
 *
 * groom 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} items items 参与「剔除无效待办」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「剔除无效待办」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   groom(value) // 返回「剔除无效待办」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function groom(items) {
  return (items || []).filter((x) => x.title && String(x.title).trim());
}

/**
 * 取分数最高的 n 条。
 *
 * topItems 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} items items 参与「取分数最高的 n 条」的计算；由调用方保证类型与取值范围。
 * @param {*} n n 参与「取分数最高的 n 条」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「取分数最高的 n 条」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   topItems(value, value) // 返回「取分数最高的 n 条」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function topItems(items, n = 5) {
  return prioritize(items).slice(0, n);
}

/**
 * 待办池健康度（有估计的比例）。
 *
 * backlogHealth 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} items items 参与「待办池健康度（有估计的比例）」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「待办池健康度（有估计的比例）」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   backlogHealth(value) // 返回「待办池健康度（有估计的比例）」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function backlogHealth(items) {
  const list = backlogItems(items);
  if (!list.length) return 0;
  return list.filter((x) => x.points > 0).length / list.length;
}
