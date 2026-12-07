import test from "node:test";
import assert from "node:assert/strict";
import { topics, searchTopics, makeArticle, stripMarkdown, excerpt, relatedTopics, formatTip, isExternal, topicCount, normalizeTopic } from "../features/help.js";

test("help.topics 用例1：帮助主题列表", () => {
  assert.deepEqual(topics().includes('快捷键'), true);
});

test("help.searchTopics 用例1：按关键词搜索主题", () => {
  assert.deepEqual(searchTopics('看板'), ['看板']);
});

test("help.makeArticle 用例1：构造帮助文章", () => {
  assert.deepEqual(makeArticle('A','B').title, 'A');
});

test("help.stripMarkdown 用例1：去除 Markdown 标记", () => {
  assert.deepEqual(stripMarkdown('**粗体**'), '粗体');
});

test("help.excerpt 用例1：文章摘要", () => {
  assert.deepEqual(excerpt({body:'abcdef'}, 3), 'abc…');
});

test("help.relatedTopics 用例1：相关主题（简单映射）", () => {
  assert.deepEqual(relatedTopics('看板'), ['任务','快捷键']);
});

test("help.formatTip 用例1：格式化提示文本", () => {
  assert.deepEqual(formatTip('先登录'), '提示：先登录');
});

test("help.isExternal 用例1：是否外部链接", () => {
  assert.deepEqual(isExternal('https://x.com'), true);
});

test("help.isExternal 用例2：是否外部链接", () => {
  assert.deepEqual(isExternal('#local'), false);
});

test("help.topicCount 用例1：主题数量", () => {
  assert.deepEqual(topicCount(), 5);
});

test("help.normalizeTopic 用例1：规范化主题名", () => {
  assert.deepEqual(normalizeTopic('  看板 '), '看板');
});
