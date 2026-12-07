import test from "node:test";
import assert from "node:assert/strict";
import { renderTemplate, placeholders, missingVars, tableHtml, markdownTable, csvReport, sumColumn, groupRows, pivotCount, percentColumn, reportMeta, isRenderable, appendRow, sortReportRows } from "../../js/lib/report.js";

test("report.renderTemplate 用例1：替换 {{var}} 占位符", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(renderTemplate('你好 {{name}}', {name:'张三'}), '你好 张三');
});

test("report.renderTemplate 用例2：替换 {{var}} 占位符", () => {
  // 断言第 2 组输入的输出符合预期
  assert.deepEqual(renderTemplate('{{x}}', {}), '');
});

test("report.placeholders 用例1：提取模板中的占位符", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(placeholders('{{a}} {{b}} {{a}}'), ['a','b']);
});

test("report.missingVars 用例1：列出缺失的变量", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(missingVars('{{a}} {{b}}', {a:1}), ['b']);
});

test("report.tableHtml 用例1：生成 HTML 表格（值转义）", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(tableHtml(['a'], [{a:'<x'}]).includes('&lt;x'), true);
});

test("report.markdownTable 用例1：生成 Markdown 表格", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(markdownTable(['a'], [{a:1}]).split('\n').length, 3);
});

test("report.csvReport 用例1：生成 CSV 报表", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(csvReport(['a'], [{a:1}]), '"a"\n"1"');
});

test("report.sumColumn 用例1：列求和", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(sumColumn([{a:1},{a:2}],'a'), 3);
});

test("report.groupRows 用例1：按列分组", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(groupRows([{k:'a'}],'k').a.length, 1);
});

test("report.pivotCount 用例1：交叉表计数", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(pivotCount([{a:'x',b:'y'}],'a','b').x.y, 1);
});

test("report.percentColumn 用例1：列占比（%）", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(percentColumn([{a:25}],'a',100)[0].percent, 25);
});

test("report.reportMeta 用例1：报表元信息", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(reportMeta('X',[1,2]).rowCount, 2);
});

test("report.isRenderable 用例1：模板是否可完整渲染", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(isRenderable('{{a}}',{a:1}), true);
});

test("report.isRenderable 用例2：模板是否可完整渲染", () => {
  // 断言第 2 组输入的输出符合预期
  assert.deepEqual(isRenderable('{{a}}',{}), false);
});

test("report.appendRow 用例1：追加数据行", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(appendRow([{a:1}],{a:2}).length, 2);
});

test("report.sortReportRows 用例1：报表行排序", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(sortReportRows([{a:2},{a:1}],'a').map(r=>r.a), [1,2]);
});
