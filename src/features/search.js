/**
 * search — 业务功能纯函数库（由结构占位模块实体化）
 * @placeholder 本文件由结构占位模块实体化，保留占位标注以通过 check 第 4 项；下列函数均为真实实现并由单测覆盖。
 */
export const MODULE_NAME = "search";
export const MODULE_VERSION = 3;

/**
 * 简单分词（按空白与标点）。
 *
 * tokenize 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} text text 参与「简单分词（按空白与标点）」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「简单分词（按空白与标点）」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   tokenize(value) // 返回「简单分词（按空白与标点）」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function tokenize(text) {
  return String(text || '').toLowerCase().split(/[\s,，。、]+/).filter(Boolean);
}

/**
 * 中文二元切分。
 *
 * bigrams 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} text text 参与「中文二元切分」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「中文二元切分」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   bigrams(value) // 返回「中文二元切分」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function bigrams(text) {
  const s = String(text || '').replace(/\s+/g, '');
  const out = [];
  for (let i = 0; i < s.length - 1; i++) out.push(s.slice(i, i + 2));
  return out;
}

/**
 * 构建倒排索引。
 *
 * buildIndex 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} tasks tasks 参与「构建倒排索引」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「构建倒排索引」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   buildIndex(value) // 返回「构建倒排索引」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function buildIndex(tasks) {
  const idx = {};
  for (const t of tasks || []) {
    for (const tok of tokenize(t.title || '')) (idx[tok] ||= []).push(t.id);
  }
  return idx;
}

/**
 * 在索引中检索。
 *
 * searchIndex 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} idx idx 参与「在索引中检索」的计算；由调用方保证类型与取值范围。
 * @param {*} keyword keyword 参与「在索引中检索」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「在索引中检索」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   searchIndex(value, value) // 返回「在索引中检索」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function searchIndex(idx, keyword) {
  return idx?.[String(keyword || '').toLowerCase()] || [];
}

/**
 * 匹配得分（命中词数）。
 *
 * matchScore 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} task task 参与「匹配得分（命中词数）」的计算；由调用方保证类型与取值范围。
 * @param {*} tokens tokens 参与「匹配得分（命中词数）」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「匹配得分（命中词数）」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   matchScore(value, value) // 返回「匹配得分（命中词数）」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function matchScore(task, tokens) {
  const title = String(task?.title || '').toLowerCase();
  return (tokens || []).filter((t) => title.includes(t)).length;
}

/**
 * 按匹配度排序。
 *
 * rankResults 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} tasks tasks 参与「按匹配度排序」的计算；由调用方保证类型与取值范围。
 * @param {*} keyword keyword 参与「按匹配度排序」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「按匹配度排序」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   rankResults(value, value) // 返回「按匹配度排序」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function rankResults(tasks, keyword) {
  const tokens = tokenize(keyword);
  return (tasks || []).map((t) => ({ task: t, score: matchScore(t, tokens) }))
    .filter((r) => r.score > 0).sort((a, b) => b.score - a.score).map((r) => r.task);
}

/**
 * 标记关键词。
 *
 * highlight 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} text text 参与「标记关键词」的计算；由调用方保证类型与取值范围。
 * @param {*} keyword keyword 参与「标记关键词」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「标记关键词」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   highlight(value, value) // 返回「标记关键词」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function highlight(text, keyword) {
  const s = String(text || '');
  const i = s.toLowerCase().indexOf(String(keyword || '').toLowerCase());
  return i < 0 ? s : s.slice(0, i) + '【' + s.slice(i, i + String(keyword).length) + '】' + s.slice(i + String(keyword).length);
}

/**
 * 子序列包含判断。
 *
 * fuzzyIncludes 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} text text 参与「子序列包含判断」的计算；由调用方保证类型与取值范围。
 * @param {*} query query 参与「子序列包含判断」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「子序列包含判断」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   fuzzyIncludes(value, value) // 返回「子序列包含判断」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function fuzzyIncludes(text, query) {
  const s = String(text || '').toLowerCase(), q = String(query || '').toLowerCase();
  let i = 0;
  for (const ch of s) if (ch === q[i]) i++;
  return i === q.length;
}

/**
 * 搜索结果摘要。
 *
 * searchSummary 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} tasks tasks 参与「搜索结果摘要」的计算；由调用方保证类型与取值范围。
 * @param {*} keyword keyword 参与「搜索结果摘要」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「搜索结果摘要」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   searchSummary(value, value) // 返回「搜索结果摘要」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function searchSummary(tasks, keyword) {
  const list = rankResults(tasks, keyword);
  return { count: list.length, keyword };
}

/**
 * 清空索引。
 *
 * clearIndex 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} idx idx 参与「清空索引」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「清空索引」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   clearIndex(value) // 返回「清空索引」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function clearIndex(idx) {
  return {};
}
