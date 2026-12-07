import test from "node:test";
import assert from "node:assert/strict";
import { toMarkdown, fromMarkdown, toHtmlList, toOpml, fromOpml, detectFormat, escapeMarkdown, csvCell, fileName, exportSummary } from "../../js/lib/export-formats.js";

test("export-formats.toMarkdown 用例1：任务导出为 Markdown 清单", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(toMarkdown([{title:'A',done:true}]), '- [x] A');
});

test("export-formats.fromMarkdown 用例1：Markdown 清单导入为任务", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(fromMarkdown('- [x] A')[0].done, true);
});

test("export-formats.toHtmlList 用例1：任务导出为 HTML 列表（转义）", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(toHtmlList([{title:'<x>',done:true}]).includes('&lt;x'), true);
});

test("export-formats.toOpml 用例1：导出 OPML 大纲", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(toOpml([{title:'A'}]).includes('outline'), true);
});

test("export-formats.fromOpml 用例1：解析 OPML 条目", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(fromOpml('<outline text="A" xmlUrl="u"/>')[0].title, 'A');
});

test("export-formats.detectFormat 用例1：识别导出格式", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(detectFormat('<?xml...'), 'opml');
});

test("export-formats.detectFormat 用例2：识别导出格式", () => {
  // 断言第 2 组输入的输出符合预期
  assert.deepEqual(detectFormat('- [ ] a'), 'markdown');
});

test("export-formats.escapeMarkdown 用例1：转义 Markdown 特殊字符", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(escapeMarkdown('a*b'), 'a\\*b');
});

test("export-formats.csvCell 用例1：CSV 单元格转义", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(csvCell('a"b'), '"a""b"');
});

test("export-formats.fileName 用例1：生成导出文件名", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(fileName('我的计划','md'), '我的计划.md');
});

test("export-formats.exportSummary 用例1：导出摘要", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(exportSummary([{done:true}]).done, 1);
});
