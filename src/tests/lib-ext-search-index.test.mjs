/**
 * lib-ext-search-index.test — search-index 扩展能力的回归单测
 * 由 scripts/gen-lib-ext.mjs 生成；解构导出以兼容函数作为值传递的用例。
 */
import test from "node:test";
import assert from "node:assert/strict";
import * as ns from "../../js/lib/search-index.js";

const { bigrams, tokenize, buildIndex, postings, idf, tf, score, search, mergeIndex, removeDoc, indexSummary, phraseTokens, termFreq, docCount, indexTerms, hasTerm, highlight, rankLimit, snippet, indexSize, clearIndex } = ns;

test("search-index.phraseTokens：短语切分（按空白）", () => {
  assert.deepEqual(phraseTokens("A B"), ["a","b"]);
});

test("search-index.phraseTokens：短语切分（按空白）", () => {
  assert.deepEqual(phraseTokens(""), []);
});

test("search-index.termFreq：词在文档里出现的次数", () => {
  assert.deepEqual(typeof termFreq("登录", "登录"), "number");
});

test("search-index.termFreq：词在文档里出现的次数", () => {
  assert.deepEqual(termFreq("", "x"), 0);
});

test("search-index.docCount：文档数", () => {
  assert.deepEqual(docCount([1,2]), 2);
});

test("search-index.docCount：文档数", () => {
  assert.deepEqual(docCount(null), 0);
});

test("search-index.indexTerms：索引里的词项列表", () => {
  assert.deepEqual(indexTerms({a:["d1"]}), ["a"]);
});

test("search-index.indexTerms：索引里的词项列表", () => {
  assert.deepEqual(indexTerms({}), []);
});

test("search-index.hasTerm：索引是否含某词", () => {
  assert.deepEqual(hasTerm({a:["d1"]}, "a"), true);
});

test("search-index.hasTerm：索引是否含某词", () => {
  assert.deepEqual(hasTerm({}, "a"), false);
});

test("search-index.highlight：高亮命中的词", () => {
  assert.deepEqual(highlight("abc", "b"), "a[b]c");
});

test("search-index.highlight：高亮命中的词", () => {
  assert.deepEqual(highlight("abc", "z"), "abc");
});

test("search-index.rankLimit：取前 n 条命中", () => {
  assert.deepEqual(rankLimit([1,2,3], 2), [1,2]);
});

test("search-index.rankLimit：取前 n 条命中", () => {
  assert.deepEqual(rankLimit([], 2), []);
});

test("search-index.snippet：生成摘要片段", () => {
  assert.deepEqual(snippet("abc", 2), "ab…");
});

test("search-index.snippet：生成摘要片段", () => {
  assert.deepEqual(snippet("abc"), "abc");
});

test("search-index.indexSize：索引倒排表总长度", () => {
  assert.deepEqual(indexSize({a:["d1","d2"]}), 2);
});

test("search-index.indexSize：索引倒排表总长度", () => {
  assert.deepEqual(indexSize({}), 0);
});

test("search-index.clearIndex：返回空索引", () => {
  assert.deepEqual(Object.keys(clearIndex()).length, 0);
});

test("search-index.clearIndex：返回空索引", () => {
  assert.deepEqual(typeof clearIndex(), "object");
});
