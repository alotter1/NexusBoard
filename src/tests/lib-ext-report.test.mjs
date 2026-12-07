/**
 * lib-ext-report.test — report 扩展能力的回归单测
 * 由 scripts/gen-lib-ext.mjs 生成；解构导出以兼容函数作为值传递的用例。
 */
import test from "node:test";
import assert from "node:assert/strict";
import * as ns from "../../js/lib/report.js";

const { renderTemplate, placeholders, missingVars, tableHtml, markdownTable, csvReport, sumColumn, groupRows, pivotCount, percentColumn, reportMeta, isRenderable, appendRow, sortReportRows, htmlEscape, reportTitle, rowCount, columnNames, limitRows, reverseRows, filterRows, dedupeRows, reportToText, hasColumn } = ns;

test("report.htmlEscape：转义 HTML 特殊字符", () => {
  assert.deepEqual(htmlEscape("<a>"), "&lt;a&gt;");
});

test("report.htmlEscape：转义 HTML 特殊字符", () => {
  assert.deepEqual(htmlEscape("a&b"), "a&amp;b");
});

test("report.reportTitle：生成报告标题 Markdown", () => {
  assert.deepEqual(reportTitle("周报"), "# 周报");
});

test("report.reportTitle：生成报告标题 Markdown", () => {
  assert.deepEqual(reportTitle("A", 2), "## A");
});

test("report.rowCount：统计报告行数", () => {
  assert.deepEqual(rowCount([1,2,3]), 3);
});

test("report.rowCount：统计报告行数", () => {
  assert.deepEqual(rowCount(null), 0);
});

test("report.columnNames：取一行的列名", () => {
  assert.deepEqual(columnNames({a:1,b:2}), ["a","b"]);
});

test("report.columnNames：取一行的列名", () => {
  assert.deepEqual(columnNames(null), []);
});

test("report.limitRows：截取前 n 行", () => {
  assert.deepEqual(limitRows([1,2,3], 2), [1,2]);
});

test("report.limitRows：截取前 n 行", () => {
  assert.deepEqual(limitRows([], 2), []);
});

test("report.reverseRows：反转行顺序（不改入参）", () => {
  assert.deepEqual(reverseRows([1,2]), [2,1]);
});

test("report.reverseRows：反转行顺序（不改入参）", () => {
  assert.deepEqual(reverseRows([]), []);
});

test("report.filterRows：按谓词过滤行", () => {
  assert.deepEqual(filterRows([1,2,3], (x) => x > 1), [2,3]);
});

test("report.filterRows：按谓词过滤行", () => {
  assert.deepEqual(filterRows(null, () => true), []);
});

test("report.dedupeRows：按某列去重", () => {
  assert.deepEqual(dedupeRows([{a:1},{a:1},{a:2}], "a").length, 2);
});

test("report.dedupeRows：按某列去重", () => {
  assert.deepEqual(dedupeRows([], "a").length, 0);
});

test("report.reportToText：把若干行拼成纯文本", () => {
  assert.deepEqual(reportToText([{a:1,b:2}]), "1\t2");
});

test("report.reportToText：把若干行拼成纯文本", () => {
  assert.deepEqual(reportToText([]), "");
});

test("report.hasColumn：是否含某列", () => {
  assert.deepEqual(hasColumn({a:1}, "a"), true);
});

test("report.hasColumn：是否含某列", () => {
  assert.deepEqual(hasColumn({}, "a"), false);
});
