import test from "node:test";
import assert from "node:assert/strict";
import { detectFormat, parseCsvLine, toCsv, toMarkdown, fromMarkdown, toJson, fromJson, sanitizeFileName, countRows, mergeImports } from "../features/importExport.js";

test("importExport.detectFormat 用例1：识别导入格式", () => {
  assert.deepEqual(detectFormat('[1,2]'), 'json');
});

test("importExport.detectFormat 用例2：识别导入格式", () => {
  assert.deepEqual(detectFormat('a\tb'), 'tsv');
});

test("importExport.parseCsvLine 用例1：解析一行 CSV", () => {
  assert.deepEqual(parseCsvLine('a,"b,c"'), ['a','b,c']);
});

test("importExport.toCsv 用例1：二维数组转 CSV", () => {
  assert.deepEqual(toCsv([['a','b']]), '"a","b"');
});

test("importExport.toMarkdown 用例1：任务列表转 Markdown", () => {
  assert.deepEqual(toMarkdown([{title:'A',done:true}]), '- [x] A');
});

test("importExport.fromMarkdown 用例1：Markdown 勾选框转任务", () => {
  assert.deepEqual(fromMarkdown('- [x] A')[0].done, true);
});

test("importExport.toJson 用例1：安全 JSON 导出", () => {
  assert.deepEqual(toJson({a:1}), '{\n  "a": 1\n}');
});

test("importExport.fromJson 用例1：安全 JSON 导入", () => {
  assert.deepEqual(fromJson('bad', 0), 0);
});

test("importExport.sanitizeFileName 用例1：文件名清洗", () => {
  assert.deepEqual(sanitizeFileName('a/b'), 'a_b');
});

test("importExport.countRows 用例1：统计文本行数", () => {
  assert.deepEqual(countRows('a\nb\n'), 2);
});

test("importExport.mergeImports 用例1：合并两次导入结果", () => {
  assert.deepEqual(mergeImports({tasks:[1]},{tasks:[2]}).tasks.length, 2);
});
