import test from "node:test";
import assert from "node:assert/strict";
import { matches, applyFilters, isEmptyFilters, byTags, byDateRange, combineAnd, filterSummary, activeFilterCount, resetFilters, invertDone } from "../features/filter.js";

test("filter.matches 用例1：任务是否匹配筛选条件", () => {
  assert.deepEqual(matches({priority:'high'},{priority:'high'}), true);
});

test("filter.matches 用例2：任务是否匹配筛选条件", () => {
  assert.deepEqual(matches({title:'abc'},{keyword:'B'}), true);
});

test("filter.applyFilters 用例1：应用筛选", () => {
  assert.deepEqual(applyFilters([{priority:'high'},{priority:'low'}],{priority:'high'}).length, 1);
});

test("filter.isEmptyFilters 用例1：筛选是否为空", () => {
  assert.deepEqual(isEmptyFilters({}), true);
});

test("filter.isEmptyFilters 用例2：筛选是否为空", () => {
  assert.deepEqual(isEmptyFilters({priority:'high'}), false);
});

test("filter.byTags 用例1：含全部指定标签", () => {
  assert.deepEqual(byTags([{tags:['a','b']}],['a']).length, 1);
});

test("filter.byDateRange 用例1：截止日在区间内", () => {
  assert.deepEqual(byDateRange([{due:'2026-01-03'}],'2026-01-01','2026-01-05').length, 1);
});

test("filter.combineAnd 用例1：合并两个筛选（AND）", () => {
  assert.deepEqual(combineAnd({priority:'high'},{done:true}).done, true);
});

test("filter.filterSummary 用例1：筛选中文摘要", () => {
  assert.deepEqual(filterSummary({priority:'high'}), '优先级=high');
});

test("filter.filterSummary 用例2：筛选中文摘要", () => {
  assert.deepEqual(filterSummary({}), '无筛选');
});

test("filter.activeFilterCount 用例1：生效筛选条件数", () => {
  assert.deepEqual(activeFilterCount({priority:'high',keyword:'x'}), 2);
});

test("filter.resetFilters 用例1：空筛选对象", () => {
  assert.deepEqual(resetFilters().priority, '');
});

test("filter.invertDone 用例1：取未完成与已完成两组", () => {
  assert.deepEqual(invertDone([{done:true},{}]).map(g=>g.length), [1,1]);
});
