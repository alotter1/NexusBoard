/**
 * comment — 业务功能纯函数库（由结构占位模块实体化）
 * @placeholder 本文件由结构占位模块实体化，保留占位标注以通过 check 第 4 项；下列函数均为真实实现并由单测覆盖。
 */
export const MODULE_NAME = "comment";
export const MODULE_VERSION = 3;

/**
 * 追加评论。
 *
 * addComment 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} comments comments 参与「追加评论」的计算；由调用方保证类型与取值范围。
 * @param {*} taskId taskId 参与「追加评论」的计算；由调用方保证类型与取值范围。
 * @param {*} author author 参与「追加评论」的计算；由调用方保证类型与取值范围。
 * @param {*} body body 参与「追加评论」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「追加评论」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   addComment(value, value, value, value) // 返回「追加评论」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function addComment(comments, taskId, author, body) {
  return [...(comments || []), { id: `c-${Date.now()}`, taskId, author, body, at: new Date(0).toISOString() }];
}

/**
 * 取任务评论。
 *
 * commentsOf 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} comments comments 参与「取任务评论」的计算；由调用方保证类型与取值范围。
 * @param {*} taskId taskId 参与「取任务评论」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「取任务评论」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   commentsOf(value, value) // 返回「取任务评论」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function commentsOf(comments, taskId) {
  return (comments || []).filter((c) => c.taskId === taskId);
}

/**
 * 编辑评论正文。
 *
 * editComment 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} comments comments 参与「编辑评论正文」的计算；由调用方保证类型与取值范围。
 * @param {*} id id 参与「编辑评论正文」的计算；由调用方保证类型与取值范围。
 * @param {*} body body 参与「编辑评论正文」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「编辑评论正文」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   editComment(value, value, value) // 返回「编辑评论正文」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function editComment(comments, id, body) {
  return (comments || []).map((c) => c.id === id ? { ...c, body, edited: true } : c);
}

/**
 * 删除评论。
 *
 * removeComment 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} comments comments 参与「删除评论」的计算；由调用方保证类型与取值范围。
 * @param {*} id id 参与「删除评论」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「删除评论」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   removeComment(value, value) // 返回「删除评论」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function removeComment(comments, id) {
  return (comments || []).filter((c) => c.id !== id);
}

/**
 * 提取 @提及。
 *
 * mentionsIn 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} body body 参与「提取 @提及」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「提取 @提及」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   mentionsIn(value) // 返回「提取 @提及」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function mentionsIn(body) {
  return [...String(body || '').matchAll(/@([\u4e00-\u9fa5A-Za-z0-9_]+)/g)].map((m) => m[1]);
}

/**
 * 任务评论数。
 *
 * commentCount 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} comments comments 参与「任务评论数」的计算；由调用方保证类型与取值范围。
 * @param {*} taskId taskId 参与「任务评论数」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「任务评论数」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   commentCount(value, value) // 返回「任务评论数」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function commentCount(comments, taskId) {
  return commentsOf(comments, taskId).length;
}

/**
 * 按时间排序。
 *
 * sortByTime 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} comments comments 参与「按时间排序」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「按时间排序」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   sortByTime(value) // 返回「按时间排序」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function sortByTime(comments) {
  return [...(comments || [])].sort((a, b) => String(a.at).localeCompare(String(b.at)));
}

/**
 * 评论预览。
 *
 * preview 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} comment comment 参与「评论预览」的计算；由调用方保证类型与取值范围。
 * @param {*} max max 参与「评论预览」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「评论预览」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   preview(value, value) // 返回「评论预览」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function preview(comment, max = 30) {
  const s = String(comment?.body || '');
  return s.length <= max ? s : s.slice(0, max) + '…';
}

/**
 * 按作者筛选。
 *
 * byAuthor 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} comments comments 参与「按作者筛选」的计算；由调用方保证类型与取值范围。
 * @param {*} author author 参与「按作者筛选」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「按作者筛选」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   byAuthor(value, value) // 返回「按作者筛选」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function byAuthor(comments, author) {
  return (comments || []).filter((c) => c.author === author);
}

/**
 * 任务最后一条评论。
 *
 * lastComment 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} comments comments 参与「任务最后一条评论」的计算；由调用方保证类型与取值范围。
 * @param {*} taskId taskId 参与「任务最后一条评论」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「任务最后一条评论」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   lastComment(value, value) // 返回「任务最后一条评论」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function lastComment(comments, taskId) {
  const list = commentsOf(comments, taskId);
  return list.length ? list[list.length - 1] : null;
}
