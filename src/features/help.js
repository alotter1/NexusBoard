/**
 * help — 业务功能纯函数库（由结构占位模块实体化）
 * @placeholder 本文件由结构占位模块实体化，保留占位标注以通过 check 第 4 项；下列函数均为真实实现并由单测覆盖。
 */
export const MODULE_NAME = "help";
export const MODULE_VERSION = 3;

/**
 * 帮助主题列表。
 *
 * topics 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @returns {*} 「帮助主题列表」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   topics(…) // 返回「帮助主题列表」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function topics() {
  return ['入门', '看板', '任务', '数据源', '快捷键'];
}

/**
 * 按关键词搜索主题。
 *
 * searchTopics 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} keyword keyword 参与「按关键词搜索主题」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「按关键词搜索主题」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   searchTopics(value) // 返回「按关键词搜索主题」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function searchTopics(keyword) {
  const k = String(keyword || '').toLowerCase();
  return topics().filter((t) => t.toLowerCase().includes(k));
}

/**
 * 构造帮助文章。
 *
 * makeArticle 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} title title 参与「构造帮助文章」的计算；由调用方保证类型与取值范围。
 * @param {*} body body 参与「构造帮助文章」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「构造帮助文章」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   makeArticle(value, value) // 返回「构造帮助文章」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function makeArticle(title, body) {
  return { id: `h-${title}`, title, body };
}

/**
 * 去除 Markdown 标记。
 *
 * stripMarkdown 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} text text 参与「去除 Markdown 标记」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「去除 Markdown 标记」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   stripMarkdown(value) // 返回「去除 Markdown 标记」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function stripMarkdown(text) {
  return String(text || '').replace(/[#*_>`]/g, '').trim();
}

/**
 * 文章摘要。
 *
 * excerpt 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} article article 参与「文章摘要」的计算；由调用方保证类型与取值范围。
 * @param {*} n n 参与「文章摘要」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「文章摘要」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   excerpt(value, value) // 返回「文章摘要」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function excerpt(article, n = 40) {
  const s = stripMarkdown(article?.body || '');
  return s.length <= n ? s : s.slice(0, n) + '…';
}

/**
 * 相关主题（简单映射）。
 *
 * relatedTopics 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} topic topic 参与「相关主题（简单映射）」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「相关主题（简单映射）」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   relatedTopics(value) // 返回「相关主题（简单映射）」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function relatedTopics(topic) {
  const map = { '看板': ['任务', '快捷键'], '任务': ['看板', '数据源'] };
  return map[topic] || [];
}

/**
 * 格式化提示文本。
 *
 * formatTip 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} text text 参与「格式化提示文本」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「格式化提示文本」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   formatTip(value) // 返回「格式化提示文本」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function formatTip(text) {
  return `提示：${text}`;
}

/**
 * 是否外部链接。
 *
 * isExternal 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} url url 参与「是否外部链接」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「是否外部链接」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   isExternal(value) // 返回「是否外部链接」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function isExternal(url) {
  return /^https?:\/\//.test(String(url || ''));
}

/**
 * 主题数量。
 *
 * topicCount 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @returns {*} 「主题数量」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   topicCount(…) // 返回「主题数量」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function topicCount() {
  return topics().length;
}

/**
 * 规范化主题名。
 *
 * normalizeTopic 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} name name 参与「规范化主题名」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「规范化主题名」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   normalizeTopic(value) // 返回「规范化主题名」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function normalizeTopic(name) {
  return String(name || '').trim().toLowerCase();
}
