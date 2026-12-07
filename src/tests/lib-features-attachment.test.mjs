import test from "node:test";
import assert from "node:assert/strict";
import { makeAttachment, formatSize, fileExt, isImage, acceptFile, rejectReason, groupByType, totalSize, without, attachmentSummary } from "../features/attachment.js";

test("attachment.makeAttachment 用例1：构造附件元数据", () => {
  assert.deepEqual(makeAttachment('a.txt', 10).name, 'a.txt');
});

test("attachment.formatSize 用例1：格式化附件大小", () => {
  assert.deepEqual(formatSize(1024), '1.0 KB');
});

test("attachment.fileExt 用例1：取文件扩展名", () => {
  assert.deepEqual(fileExt('a.TXT'), 'txt');
});

test("attachment.fileExt 用例2：取文件扩展名", () => {
  assert.deepEqual(fileExt('noext'), '');
});

test("attachment.isImage 用例1：是否图片文件", () => {
  assert.deepEqual(isImage('a.png'), true);
});

test("attachment.isImage 用例2：是否图片文件", () => {
  assert.deepEqual(isImage('a.pdf'), false);
});

test("attachment.acceptFile 用例1：扩展名是否在允许列表", () => {
  assert.deepEqual(acceptFile('a.pdf', ['pdf']), true);
});

test("attachment.rejectReason 用例1：返回拒绝原因或 null", () => {
  assert.deepEqual(rejectReason('a.exe',['pdf'],100,10), '文件类型不支持');
});

test("attachment.rejectReason 用例2：返回拒绝原因或 null", () => {
  assert.deepEqual(rejectReason('a.pdf',['pdf'],100,200), '文件过大');
});

test("attachment.groupByType 用例1：按扩展名分组", () => {
  assert.deepEqual(groupByType([{name:'a.png'}]).png.length, 1);
});

test("attachment.totalSize 用例1：附件总大小", () => {
  assert.deepEqual(totalSize([{size:10},{size:20}]), 30);
});

test("attachment.without 用例1：移除指定附件", () => {
  assert.deepEqual(without([{id:1},{id:2}], 1).length, 1);
});

test("attachment.attachmentSummary 用例1：附件摘要", () => {
  assert.deepEqual(attachmentSummary([{size:5}]).bytes, 5);
});
