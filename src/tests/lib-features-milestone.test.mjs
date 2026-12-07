import test from "node:test";
import assert from "node:assert/strict";
import { makeMilestone, isOverdue, markDone, sortByDue, upcoming, completionRate, nextMilestone, milestoneSummary, linkTasks, byStatus } from "../features/milestone.js";

test("milestone.makeMilestone 用例1：构造里程碑", () => {
  assert.deepEqual(makeMilestone('M','2026-01-01').title, 'M');
});

test("milestone.isOverdue 用例1：里程碑是否逾期", () => {
  assert.deepEqual(isOverdue({due:'2026-01-01'},'2026-01-02'), true);
});

test("milestone.markDone 用例1：标记完成", () => {
  assert.deepEqual(markDone({}).done, true);
});

test("milestone.sortByDue 用例1：按截止日排序", () => {
  assert.deepEqual(sortByDue([{due:'b'},{due:'a'}]).map(m=>m.due), ['a','b']);
});

test("milestone.upcoming 用例1：临近里程碑", () => {
  assert.deepEqual(upcoming([{due:'2026-01-03'}],'2026-01-01','2026-01-07').length, 1);
});

test("milestone.completionRate 用例1：完成率", () => {
  assert.deepEqual(completionRate([{done:true},{}]), 0.5);
});

test("milestone.nextMilestone 用例1：下一个未完成里程碑", () => {
  assert.deepEqual(nextMilestone([{due:'2026-01-03'}],'2026-01-01').due, '2026-01-03');
});

test("milestone.milestoneSummary 用例1：里程碑摘要", () => {
  assert.deepEqual(milestoneSummary([{due:'2026-01-01'}],'2026-01-02').overdue, 1);
});

test("milestone.linkTasks 用例1：关联任务", () => {
  assert.deepEqual(linkTasks({}, ['t1']).taskIds, ['t1']);
});

test("milestone.byStatus 用例1：按状态分组", () => {
  assert.deepEqual(byStatus([{done:true}],'2026-01-02').done.length, 1);
});
