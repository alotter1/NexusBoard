import test from "node:test";
import assert from "node:assert/strict";
import { addComment, commentsOf, editComment, removeComment, mentionsIn, commentCount, sortByTime, preview, byAuthor, lastComment } from "../features/comment.js";

test("comment.addComment 用例1：追加评论", () => {
  assert.deepEqual(addComment([],'t1','u1','hi').length, 1);
});

test("comment.commentsOf 用例1：取任务评论", () => {
  assert.deepEqual(commentsOf([{taskId:'t1'}],'t1').length, 1);
});

test("comment.editComment 用例1：编辑评论正文", () => {
  assert.deepEqual(editComment([{id:'c1'}],'c1','new')[0].edited, true);
});

test("comment.removeComment 用例1：删除评论", () => {
  assert.deepEqual(removeComment([{id:'c1'}],'c1').length, 0);
});

test("comment.mentionsIn 用例1：提取 @提及", () => {
  assert.deepEqual(mentionsIn('@张三 @bob 你好'), ['张三','bob']);
});

test("comment.commentCount 用例1：任务评论数", () => {
  assert.deepEqual(commentCount([{taskId:'t1'}],'t1'), 1);
});

test("comment.sortByTime 用例1：按时间排序", () => {
  assert.deepEqual(sortByTime([{at:'b'},{at:'a'}]).map(c=>c.at), ['a','b']);
});

test("comment.preview 用例1：评论预览", () => {
  assert.deepEqual(preview({body:'abcdef'}, 3), 'abc…');
});

test("comment.byAuthor 用例1：按作者筛选", () => {
  assert.deepEqual(byAuthor([{author:'u1'}],'u1').length, 1);
});

test("comment.lastComment 用例1：任务最后一条评论", () => {
  assert.deepEqual(lastComment([{taskId:'t1',body:'x'}],'t1').body, 'x');
});
