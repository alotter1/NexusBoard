import test from "node:test";
import assert from "node:assert/strict";
import { normalizeQuery, isQueryEmpty, highlightRanges, suggest, recentQueries, addRecent, clearQueries, searchSummary, debounceDelay, escClears } from "../components/searchBox.js";

test("searchBox.normalizeQuery 用例1：规范化搜索词", () => {
  assert.deepEqual(normalizeQuery('  AbC '), 'abc');
});

test("searchBox.isQueryEmpty 用例1：搜索词是否为空", () => {
  assert.deepEqual(isQueryEmpty('  '), true);
});

test("searchBox.highlightRanges 用例1：高亮区间 [start,end]", () => {
  assert.deepEqual(highlightRanges('abab','ab'), [[0,2],[2,4]]);
});

test("searchBox.suggest 用例1：搜索建议", () => {
  assert.deepEqual(suggest(['apple','banana'],'ap'), ['apple']);
});

test("searchBox.recentQueries 用例1：最近搜索词", () => {
  assert.deepEqual(recentQueries(['a','b','a'], 2), ['b','a']);
});

test("searchBox.addRecent 用例1：加入最近搜索", () => {
  assert.deepEqual(addRecent(['b'],'a'), ['a','b']);
});

test("searchBox.clearQueries 用例1：清空搜索历史", () => {
  assert.deepEqual(clearQueries(), []);
});

test("searchBox.searchSummary 用例1：搜索结果摘要", () => {
  assert.deepEqual(searchSummary([1,2],'x'), '「x」找到 2 项');
});

test("searchBox.debounceDelay 用例1：防抖延迟", () => {
  assert.deepEqual(debounceDelay('instant'), 0);
});

test("searchBox.escClears 用例1：Esc 是否清空", () => {
  assert.deepEqual(escClears({escClears:true}), true);
});
