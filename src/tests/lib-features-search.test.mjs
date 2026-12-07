import test from "node:test";
import assert from "node:assert/strict";
import { tokenize, bigrams, buildIndex, searchIndex, matchScore, rankResults, highlight, fuzzyIncludes, searchSummary, clearIndex } from "../features/search.js";

test("search.tokenize 用例1：简单分词（按空白与标点）", () => {
  assert.deepEqual(tokenize('Hello 世界'), ['hello','世界']);
});

test("search.bigrams 用例1：中文二元切分", () => {
  assert.deepEqual(bigrams('中文搜索'), ['中文','文搜','搜索']);
});

test("search.buildIndex 用例1：构建倒排索引", () => {
  assert.deepEqual(buildIndex([{id:'t1',title:'登录页面'}]).hasOwnProperty('登录页面'), true);
});

test("search.searchIndex 用例1：在索引中检索", () => {
  assert.deepEqual(searchIndex({a:['t1']},'a'), ['t1']);
});

test("search.matchScore 用例1：匹配得分（命中词数）", () => {
  assert.deepEqual(matchScore({title:'登录页面'},['登录','页面']), 2);
});

test("search.rankResults 用例1：按匹配度排序", () => {
  assert.deepEqual(rankResults([{title:'登录'},{title:'无关'}],'登录').length, 1);
});

test("search.highlight 用例1：标记关键词", () => {
  assert.deepEqual(highlight('登录页面','登录'), '【登录】页面');
});

test("search.fuzzyIncludes 用例1：子序列包含判断", () => {
  assert.deepEqual(fuzzyIncludes('登录页面','登面'), true);
});

test("search.fuzzyIncludes 用例2：子序列包含判断", () => {
  assert.deepEqual(fuzzyIncludes('abc','ac'), true);
});

test("search.searchSummary 用例1：搜索结果摘要", () => {
  assert.deepEqual(searchSummary([{title:'登录'}],'登录').count, 1);
});

test("search.clearIndex 用例1：清空索引", () => {
  assert.deepEqual(clearIndex({a:1}), {});
});
