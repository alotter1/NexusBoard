/**
 * lib-ext-export-formats.test — export-formats 扩展能力的回归单测
 * 由 scripts/gen-lib-ext.mjs 生成；解构导出以兼容函数作为值传递的用例。
 */
import test from "node:test";
import assert from "node:assert/strict";
import * as ns from "../../js/lib/export-formats.js";

const { toMarkdown, fromMarkdown, toHtmlList, toOpml, fromOpml, detectFormat, escapeMarkdown, csvCell, fileName, exportSummary, toJsonPretty, fromJsonSafe, toBulletList, toCheckboxList, stripMarkdown, wordCount, headingLevel, slugFromTitle, frontMatter, mimeForFormat } = ns;

test("export-formats.toJsonPretty：美化 JSON 输出", () => {
  assert.deepEqual(toJsonPretty({a:1}), "{\n  \"a\": 1\n}");
});

test("export-formats.toJsonPretty：美化 JSON 输出", () => {
  assert.deepEqual(toJsonPretty(null), "null");
});

test("export-formats.fromJsonSafe：安全解析 JSON", () => {
  assert.deepEqual(fromJsonSafe("{\"a\":1}").a, 1);
});

test("export-formats.fromJsonSafe：安全解析 JSON", () => {
  assert.deepEqual(fromJsonSafe("bad"), null);
});

test("export-formats.toBulletList：生成无序列表", () => {
  assert.deepEqual(toBulletList(["a","b"]), "- a\n- b");
});

test("export-formats.toBulletList：生成无序列表", () => {
  assert.deepEqual(toBulletList([]), "");
});

test("export-formats.toCheckboxList：生成任务勾选列表", () => {
  assert.deepEqual(toCheckboxList(["a"], ["a"]), "- [x] a");
});

test("export-formats.toCheckboxList：生成任务勾选列表", () => {
  assert.deepEqual(toCheckboxList(["a"]), "- [ ] a");
});

test("export-formats.stripMarkdown：去掉常见 Markdown 标记", () => {
  assert.deepEqual(stripMarkdown("## Hi **x**"), "Hi x");
});

test("export-formats.stripMarkdown：去掉常见 Markdown 标记", () => {
  assert.deepEqual(stripMarkdown(""), "");
});

test("export-formats.wordCount：统计词数", () => {
  assert.deepEqual(wordCount("a b c"), 3);
});

test("export-formats.wordCount：统计词数", () => {
  assert.deepEqual(wordCount(""), 0);
});

test("export-formats.headingLevel：取标题层级", () => {
  assert.deepEqual(headingLevel("## A"), 2);
});

test("export-formats.headingLevel：取标题层级", () => {
  assert.deepEqual(headingLevel("A"), 0);
});

test("export-formats.slugFromTitle：由标题生成 slug", () => {
  assert.deepEqual(slugFromTitle("Hello World"), "hello-world");
});

test("export-formats.slugFromTitle：由标题生成 slug", () => {
  assert.deepEqual(slugFromTitle(""), "");
});

test("export-formats.frontMatter：生成 YAML front matter", () => {
  assert.deepEqual(frontMatter({title:"A"}), "---\ntitle: A\n---");
});

test("export-formats.frontMatter：生成 YAML front matter", () => {
  assert.deepEqual(typeof frontMatter({}), "string");
});

test("export-formats.mimeForFormat：导出格式对应 MIME", () => {
  assert.deepEqual(mimeForFormat("json"), "application/json");
});

test("export-formats.mimeForFormat：导出格式对应 MIME", () => {
  assert.deepEqual(mimeForFormat("x"), "text/plain");
});
