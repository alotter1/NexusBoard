import test from "node:test";
import assert from "node:assert/strict";
import { recordActivity, activityFeed, filterByActor, filterByType, recentActivities, activityCount, groupByDay, describeActivity, dedupeActivities, mergeActivities } from "../features/activity.js";

test("activity.recordActivity 用例1：追加一条活动记录（不改原数组）", () => {
  assert.deepEqual(recordActivity([], {type:'x'}).length, 1);
});

test("activity.activityFeed 用例1：取最近 n 条活动", () => {
  assert.deepEqual(activityFeed([{id:1},{id:2}], 1).length, 1);
});

test("activity.filterByActor 用例1：按操作者筛选", () => {
  assert.deepEqual(filterByActor([{actor:'u1'},{actor:'u2'}],'u1').length, 1);
});

test("activity.filterByType 用例1：按类型筛选", () => {
  assert.deepEqual(filterByType([{type:'create'}],'create').length, 1);
});

test("activity.recentActivities 用例1：取指定时间之后的记录", () => {
  assert.deepEqual(recentActivities([{at:'2026-01-02'},{at:'2026-01-01'}],'2026-01-02').length, 1);
});

test("activity.activityCount 用例1：活动总数", () => {
  assert.deepEqual(activityCount([1,2,3]), 3);
});

test("activity.groupByDay 用例1：按日期分组", () => {
  assert.deepEqual(groupByDay([{at:'2026-01-01T00:00:00Z'}]).hasOwnProperty('2026-01-01'), true);
});

test("activity.describeActivity 用例1：活动描述文本", () => {
  assert.deepEqual(describeActivity({actor:'u1',type:'done'}), 'u1 执行了 done');
});

test("activity.dedupeActivities 用例1：按 id 去重", () => {
  assert.deepEqual(dedupeActivities([{id:1},{id:1},{id:2}]).length, 2);
});

test("activity.mergeActivities 用例1：合并两组活动并按时间排序", () => {
  assert.deepEqual(mergeActivities([{at:'b'}],[{at:'a'}]).map(x=>x.at), ['a','b']);
});
