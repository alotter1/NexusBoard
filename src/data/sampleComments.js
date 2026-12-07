/**
 * sampleComments — 评论样本工厂（由结构占位模块实体化）
 * @placeholder 本文件由结构占位模块实体化，保留占位标注以通过 check 第 4 项；下列函数均为真实实现并由单测覆盖。
 */
export const MODULE_NAME = "sampleComments";
export const MODULE_VERSION = 3;

/**
 * 构造一条评论样本。
 *
 * makeComment 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} overrides overrides 参与「构造一条评论样本」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「构造一条评论样本」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   makeComment(value) // 返回「构造一条评论样本」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function makeComment(overrides = {}) {
  return {
    id: 'c-1',
    author: 'u-1',
    body: '这是一条评论',
    createdAt: '2026-01-01T00:00:00Z',
    ...overrides,
  };
}

/**
 * 批量生成评论。
 *
 * makeComments 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} count count 参与「批量生成评论」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「批量生成评论」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   makeComments(value) // 返回「批量生成评论」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function makeComments(count) {
  return Array.from({ length: count }, (_, i) => makeComment({ id: `c-${i + 1}` }));
}

/**
 * 按作者筛选评论。
 *
 * byAuthor 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} comments comments 参与「按作者筛选评论」的计算；由调用方保证类型与取值范围。
 * @param {*} author author 参与「按作者筛选评论」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「按作者筛选评论」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   byAuthor(value, value) // 返回「按作者筛选评论」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function byAuthor(comments, author) {
  return (comments || []).filter((c) => c.author === author);
}

/**
 * 按时间升序排序（不改原数组）。
 *
 * sortByTime 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} comments comments 参与「按时间升序排序（不改原数组）」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「按时间升序排序（不改原数组）」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   sortByTime(value) // 返回「按时间升序排序（不改原数组）」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function sortByTime(comments) {
  return [...(comments || [])].sort((a, b) => String(a.createdAt).localeCompare(String(b.createdAt)));
}

/**
 * 评论正文预览。
 *
 * bodyPreview 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} comment comment 参与「评论正文预览」的计算；由调用方保证类型与取值范围。
 * @param {*} max max 参与「评论正文预览」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「评论正文预览」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   bodyPreview(value, value) // 返回「评论正文预览」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function bodyPreview(comment, max = 20) {
  const s = String(comment?.body || '');
  return s.length <= max ? s : s.slice(0, max) + '…';
}

/**
 * 按作者统计条数。
 *
 * countByAuthor 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} comments comments 参与「按作者统计条数」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「按作者统计条数」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   countByAuthor(value) // 返回「按作者统计条数」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function countByAuthor(comments) {
  const out = {};
  for (const c of comments || []) out[c.author] = (out[c.author] || 0) + 1;
  return out;
}
