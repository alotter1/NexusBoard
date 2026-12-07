import test from "node:test";
import assert from "node:assert/strict";
import { makeComment, makeComments, byAuthor, sortByTime, bodyPreview, countByAuthor } from "../data/sampleComments.js";

test("sampleComments.makeComment 用例1：构造一条评论样本", () => {
  assert.deepEqual(makeComment({body:'Hi'}).body, 'Hi');
});

test("sampleComments.makeComment 用例2：构造一条评论样本", () => {
  assert.deepEqual(makeComment().author, 'u-1');
});

test("sampleComments.makeComments 用例1：批量生成评论", () => {
  assert.deepEqual(makeComments(2).length, 2);
});

test("sampleComments.byAuthor 用例1：按作者筛选评论", () => {
  assert.deepEqual(byAuthor([{author:'u1'},{author:'u2'}], 'u1').length, 1);
});

test("sampleComments.sortByTime 用例1：按时间升序排序（不改原数组）", () => {
  assert.deepEqual(sortByTime([{createdAt:'b'},{createdAt:'a'}]).map(c=>c.createdAt), ['a','b']);
});

test("sampleComments.bodyPreview 用例1：评论正文预览", () => {
  assert.deepEqual(bodyPreview({body:'abcdef'}, 3), 'abc…');
});

test("sampleComments.bodyPreview 用例2：评论正文预览", () => {
  assert.deepEqual(bodyPreview({body:'ab'}, 5), 'ab');
});

test("sampleComments.countByAuthor 用例1：按作者统计条数", () => {
  assert.deepEqual(countByAuthor([{author:'u1'},{author:'u1'},{author:'u2'}]), {'u1':2,'u2':1});
});
