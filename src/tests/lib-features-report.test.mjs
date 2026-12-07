import test from "node:test";
import assert from "node:assert/strict";
import { makeReport, totalRow, groupCount, toTable, percentOf, trend, topN, filterRows, reportSummary, isEmptyReport } from "../features/report.js";

test("report.makeReport 用例1：构造报表", () => {
  assert.deepEqual(makeReport('X',[]).title, 'X');
});

test("report.totalRow 用例1：合计行", () => {
  assert.deepEqual(totalRow([{a:1},{a:2}]).a, 3);
});

test("report.groupCount 用例1：按字段分组计数", () => {
  assert.deepEqual(groupCount([{k:'a'}],'k').a, 1);
});

test("report.toTable 用例1：生成文本表格", () => {
  assert.deepEqual(toTable([{a:1}],['a']), 'a\n1');
});

test("report.percentOf 用例1：占比百分比", () => {
  assert.deepEqual(percentOf(1, 4), 25);
});

test("report.trend 用例1：按字段求和的趋势序列", () => {
  assert.deepEqual(trend([{v:1},{v:2}],'v'), [1,2]);
});

test("report.topN 用例1：取某字段最大的 n 行", () => {
  assert.deepEqual(topN([{v:1},{v:3}],'v',1)[0].v, 3);
});

test("report.filterRows 用例1：筛选报表行", () => {
  assert.deepEqual(filterRows([{v:1},{v:2}], r=>r.v>1).length, 1);
});

test("report.reportSummary 用例1：报表摘要", () => {
  assert.deepEqual(reportSummary({title:'A',rows:[1]}).rows, 1);
});

test("report.isEmptyReport 用例1：报表是否为空", () => {
  assert.deepEqual(isEmptyReport({rows:[]}), true);
});
