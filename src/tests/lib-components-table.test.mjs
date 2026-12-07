import test from "node:test";
import assert from "node:assert/strict";
import { columns, sortBy, nextSortDir, cellText, selectedRows, toggleRow, allSelected, ariaSort, tableSummary, filterRows } from "../components/table.js";

test("table.columns 用例1：从数据推断列", () => {
  assert.deepEqual(columns([{a:1,b:2}]), ['a','b']);
});

test("table.sortBy 用例1：按列排序（稳定）", () => {
  assert.deepEqual(sortBy([{a:2},{a:1}],'a').map(r=>r.a), [1,2]);
});

test("table.nextSortDir 用例1：下一次排序方向", () => {
  assert.deepEqual(nextSortDir('asc'), 'desc');
});

test("table.cellText 用例1：单元格文本", () => {
  assert.deepEqual(cellText({a:1},'a'), '1');
});

test("table.selectedRows 用例1：选中行", () => {
  assert.deepEqual(selectedRows([{id:'r1'}],['r1']).length, 1);
});

test("table.toggleRow 用例1：切换行选中", () => {
  assert.deepEqual(toggleRow(['r1'],'r2'), ['r1','r2']);
});

test("table.allSelected 用例1：是否全选", () => {
  assert.deepEqual(allSelected([{id:'r1'}],['r1']), true);
});

test("table.ariaSort 用例1：表头 aria-sort", () => {
  assert.deepEqual(ariaSort('a','a','asc'), 'ascending');
});

test("table.tableSummary 用例1：表格摘要", () => {
  assert.deepEqual(tableSummary([{a:1}]).cols, 1);
});

test("table.filterRows 用例1：按关键词筛选行", () => {
  assert.deepEqual(filterRows([{a:'Apple'}],'app',['a']).length, 1);
});
