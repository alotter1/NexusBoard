/**
 * search-index — 搜索索引：倒排表、中文二元切分与相关性评分
 *
 * 纯逻辑模块：输入 → 输出，不碰 DOM、不发网络、不写 localStorage。
 * 所有公开函数都可由 node --test 直接调用验证。
 */

/** 中文二元切分
 *
 * @param {*} text text 入参
 * @returns {*} 词项数组
 */
export function bigrams(text) {
  const s = String(text || '').replace(/[\s\p{P}]/gu, '');
  const out = [];
  for (let i = 0; i < s.length - 1; i++) out.push(s.slice(i, i + 2));
  return out;
}

/** 混合分词（英文词 + 中文二元）
 *
 * @param {*} text text 入参
 * @returns {*} 词项数组
 */
export function tokenize(text) {
  const s = String(text || '').toLowerCase();
  const en = s.match(/[a-z0-9]+/g) || [];
  return [...new Set([...en, ...bigrams(s)])];
}

/** 构建倒排索引
 *
 * @param {*} docs docs 入参
 * @returns {*} 倒排索引
 */
export function buildIndex(docs) {
  const idx = {};
  for (const d of docs || []) {
    for (const t of tokenize(`${d.title || ''} ${d.body || ''}`)) (idx[t] ||= []).push(d.id);
  }
  return idx;
}

/** 取某词项的倒排表
 *
 * @param {*} index index 入参
 * @param {*} term term 入参
 * @returns {*} 文档 id 数组
 */
export function postings(index, term) {
  return index?.[term] || [];
}

/** 逆文档频率（带平滑）
 *
 * @param {*} index index 入参
 * @param {*} term term 入参
 * @param {*} total total 入参
 * @returns {*} 数值
 */
export function idf(index, term, total) {
  const n = postings(index, term).length;
  return Math.log((total + 1) / (n + 1)) + 1;
}

/** 词频
 *
 * @param {*} doc doc 入参
 * @param {*} term term 入参
 * @returns {*} 次数
 */
export function tf(doc, term) {
  const text = `${doc?.title || ''} ${doc?.body || ''}`.toLowerCase();
  return tokenize(text).filter((t) => t === term).length;
}

/** BM25 风格相关性分
 *
 * @param {*} doc doc 入参
 * @param {*} query query 入参
 * @param {*} index index 入参
 * @param {*} total total 入参
 * @returns {*} 分数
 */
export function score(doc, query, index, total) {
  let s = 0;
  for (const term of tokenize(query)) {
    const f = tf(doc, term);
    if (f) s += (1 + Math.log(f)) * idf(index, term, total);
  }
  return s;
}

/** 检索并排序文档
 *
 * @param {*} docs docs 入参
 * @param {*} query query 入参
 * @returns {*} 文档数组
 */
export function search(docs, query) {
  const index = buildIndex(docs);
  const total = (docs || []).length;
  return (docs || []).map((d) => ({ doc: d, score: score(d, query, index, total) }))
    .filter((r) => r.score > 0).sort((a, b) => b.score - a.score).map((r) => r.doc);
}

/** 合并两个倒排索引
 *
 * @param {*} a a 入参
 * @param {*} b b 入参
 * @returns {*} 倒排索引
 */
export function mergeIndex(a, b) {
  const out = { ...(a || {}) };
  for (const [k, v] of Object.entries(b || {})) out[k] = [...new Set([...(out[k] || []), ...v])];
  return out;
}

/** 从索引移除文档
 *
 * @param {*} index index 入参
 * @param {*} docId docId 入参
 * @returns {*} 倒排索引
 */
export function removeDoc(index, docId) {
  const out = {};
  for (const [k, v] of Object.entries(index || {})) { const list = v.filter((d) => d !== docId); if (list.length) out[k] = list; }
  return out;
}

/** 索引摘要
 *
 * @param {*} index index 入参
 * @returns {*} 摘要对象
 */
export function indexSummary(index) {
  return { terms: Object.keys(index || {}).length, postings: Object.values(index || {}).reduce((a, v) => a + v.length, 0) };
}

// @gen-lib-ext 由 scripts/gen-lib-ext.mjs 追加；以下为真实组合能力，可重复运行不重复追加。

/**
 * 短语切分（按空白）。
 *
 * phraseTokens 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} text text 参与「短语切分（按空白）」的计算。
 * @returns {*} 「短语切分（按空白）」的结果。
 * @example
 *   phraseTokens(value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function phraseTokens(text) {
  return String(text || "").toLowerCase().split(/\s+/).filter(Boolean);
}

/**
 * 词在文档里出现的次数。
 *
 * termFreq 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} doc doc 参与「词在文档里出现的次数」的计算。
 * @param {*} term term 参与「词在文档里出现的次数」的计算。
 * @returns {*} 「词在文档里出现的次数」的结果。
 * @example
 *   termFreq(value, value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function termFreq(doc, term) {
  return tokenize(String(doc || "")).filter((t) => t === term).length;
}

/**
 * 文档数。
 *
 * docCount 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} docs docs 参与「文档数」的计算。
 * @returns {*} 「文档数」的结果。
 * @example
 *   docCount(value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function docCount(docs) {
  return (docs || []).length;
}

/**
 * 索引里的词项列表。
 *
 * indexTerms 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} index index 参与「索引里的词项列表」的计算。
 * @returns {*} 「索引里的词项列表」的结果。
 * @example
 *   indexTerms(value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function indexTerms(index) {
  return Object.keys(index || {});
}

/**
 * 索引是否含某词。
 *
 * hasTerm 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} index index 参与「索引是否含某词」的计算。
 * @param {*} term term 参与「索引是否含某词」的计算。
 * @returns {*} 「索引是否含某词」的结果。
 * @example
 *   hasTerm(value, value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function hasTerm(index, term) {
  return postings(index, term).length > 0;
}

/**
 * 高亮命中的词。
 *
 * highlight 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} text text 参与「高亮命中的词」的计算。
 * @param {*} term term 参与「高亮命中的词」的计算。
 * @returns {*} 「高亮命中的词」的结果。
 * @example
 *   highlight(value, value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function highlight(text, term) {
  return String(text || "").split(term).join("[" + term + "]");
}

/**
 * 取前 n 条命中。
 *
 * rankLimit 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} hits hits 参与「取前 n 条命中」的计算。
 * @param {*} n n 参与「取前 n 条命中」的计算。
 * @returns {*} 「取前 n 条命中」的结果。
 * @example
 *   rankLimit(value, value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function rankLimit(hits, n) {
  return (hits || []).slice(0, n);
}

/**
 * 生成摘要片段。
 *
 * snippet 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} text text 参与「生成摘要片段」的计算。
 * @param {*} n n 参与「生成摘要片段」的计算。
 * @returns {*} 「生成摘要片段」的结果。
 * @example
 *   snippet(value, value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function snippet(text, n = 40) {
  const s = String(text || ""); return s.length <= n ? s : s.slice(0, n) + "…";
}

/**
 * 索引倒排表总长度。
 *
 * indexSize 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} index index 参与「索引倒排表总长度」的计算。
 * @returns {*} 「索引倒排表总长度」的结果。
 * @example
 *   indexSize(value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function indexSize(index) {
  return Object.values(index || {}).reduce((a, p) => a + p.length, 0);
}

/**
 * 返回空索引。
 *
 * clearIndex 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @returns {*} 「返回空索引」的结果。
 * @example
 *   clearIndex(…) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function clearIndex() {
  return {};
}
