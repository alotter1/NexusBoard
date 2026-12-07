import test from "node:test";
import assert from "node:assert/strict";
import { pushNotification, unreadCount, markRead, markAllRead, visibleTo, mentionNames, dueReminders, sortByTime, cleanupOld, notificationSummary } from "../features/notification.js";

test("notification.pushNotification 用例1：追加通知", () => {
  assert.deepEqual(pushNotification([], {body:'x'}).length, 1);
});

test("notification.unreadCount 用例1：未读数量", () => {
  assert.deepEqual(unreadCount([{read:false},{read:true}]), 1);
});

test("notification.markRead 用例1：标记已读", () => {
  assert.deepEqual(markRead([{id:'n1'}],'n1')[0].read, true);
});

test("notification.markAllRead 用例1：全部已读", () => {
  assert.deepEqual(markAllRead([{read:false}]).every(n=>n.read), true);
});

test("notification.visibleTo 用例1：对某用户可见的通知", () => {
  assert.deepEqual(visibleTo([{to:'u1'},{to:'u2'}],'u1').length, 1);
});

test("notification.mentionNames 用例1：提取 @提及人名", () => {
  assert.deepEqual(mentionNames('@张三 你好'), ['张三']);
});

test("notification.dueReminders 用例1：生成到期提醒", () => {
  assert.deepEqual(dueReminders([{due:'2026-01-02',title:'A'}],'2026-01-01','2026-01-05').length, 1);
});

test("notification.sortByTime 用例1：按时间排序", () => {
  assert.deepEqual(sortByTime([{at:'b'},{at:'a'}]).map(n=>n.at), ['a','b']);
});

test("notification.cleanupOld 用例1：清理旧通知", () => {
  assert.deepEqual(cleanupOld([{at:'2026-01-01'},{at:'2026-01-03'}],'2026-01-02').length, 1);
});

test("notification.notificationSummary 用例1：通知摘要", () => {
  assert.deepEqual(notificationSummary([{read:false}]).unread, 1);
});
