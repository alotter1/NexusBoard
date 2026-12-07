import test from "node:test";
import assert from "node:assert/strict";
import { pageCount, clampPage, pageSlice, rangeLabel, pageNumbers, canPrev, canNext, pageSizeOptions, paginationState, resetPage } from "../components/pagination.js";

test("pagination.pageCount 用例1：总页数", () => {
  assert.deepEqual(pageCount(25, 10), 3);
});

test("pagination.pageCount 用例2：总页数", () => {
  assert.deepEqual(pageCount(0, 10), 0);
});

test("pagination.clampPage 用例1：夹取页码到合法范围", () => {
  assert.deepEqual(clampPage(5, 3), 3);
});

test("pagination.clampPage 用例2：夹取页码到合法范围", () => {
  assert.deepEqual(clampPage(0, 3), 1);
});

test("pagination.pageSlice 用例1：当前页数据", () => {
  assert.deepEqual(pageSlice([1,2,3], 2, 2), [3]);
});

test("pagination.rangeLabel 用例1：页码范围文本", () => {
  assert.deepEqual(rangeLabel(1, 10, 25), '1-10 / 25');
});

test("pagination.pageNumbers 用例1：页码按钮序列", () => {
  assert.deepEqual(pageNumbers(3, 5, 1), [2,3,4]);
});

test("pagination.canPrev 用例1：是否有上一页", () => {
  assert.deepEqual(canPrev(1), false);
});

test("pagination.canPrev 用例2：是否有上一页", () => {
  assert.deepEqual(canPrev(2), true);
});

test("pagination.canNext 用例1：是否有下一页", () => {
  assert.deepEqual(canNext(1, 3), true);
});

test("pagination.pageSizeOptions 用例1：每页条数选项", () => {
  assert.deepEqual(pageSizeOptions()[1], 20);
});

test("pagination.paginationState 用例1：分页控件状态", () => {
  assert.deepEqual(paginationState(25, 1, 10).pages, 3);
});

test("pagination.resetPage 用例1：重置页码", () => {
  assert.deepEqual(resetPage(), 1);
});
