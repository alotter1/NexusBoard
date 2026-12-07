import test from "node:test";
import assert from "node:assert/strict";
import { bigrams, tokenize, buildIndex, postings, idf, tf, score, search, mergeIndex, removeDoc, indexSummary } from "../../js/lib/search-index.js";

test("search-index.bigrams 用例1：中文二元切分", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(bigrams('中文搜索'), ['中文','文搜','搜索']);
});

test("search-index.bigrams 用例2：中文二元切分", () => {
  // 断言第 2 组输入的输出符合预期
  assert.deepEqual(bigrams('a'), []);
});

test("search-index.tokenize 用例1：混合分词（英文词 + 中文二元）", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(tokenize('Hello 世界').includes('hello'), true);
});

test("search-index.tokenize 用例2：混合分词（英文词 + 中文二元）", () => {
  // 断言第 2 组输入的输出符合预期
  assert.deepEqual(tokenize('Hello 世界').includes('世界'), true);
});

test("search-index.buildIndex 用例1：构建倒排索引", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(buildIndex([{id:'d1',title:'登录页'}]).hasOwnProperty('登录'), true);
});

test("search-index.postings 用例1：取某词项的倒排表", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(postings({a:['d1']},'a'), ['d1']);
});

test("search-index.idf 用例1：逆文档频率（带平滑）", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(idf({a:['d1']},'a',10) > 0, true);
});

test("search-index.idf 用例2：逆文档频率（带平滑）", () => {
  // 断言第 2 组输入的输出符合预期
  assert.deepEqual(idf({},'x',0), 1);
});

test("search-index.tf 用例1：词频", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(tf({title:'aa'},'aa') >= 1, true);
});

test("search-index.score 用例1：BM25 风格相关性分", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(score({title:'登录页'},'登录',buildIndex([{id:'d1',title:'登录页'}]),1) > 0, true);
});

test("search-index.search 用例1：检索并排序文档", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(search([{id:'d1',title:'登录'}],'登录').length, 1);
});

test("search-index.mergeIndex 用例1：合并两个倒排索引", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(mergeIndex({a:['d1']},{a:['d2']}).a.length, 2);
});

test("search-index.removeDoc 用例1：从索引移除文档", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(removeDoc({a:['d1','d2']},'d1').a, ['d2']);
});

test("search-index.indexSummary 用例1：索引摘要", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(indexSummary({a:['d1']}).terms, 1);
});
