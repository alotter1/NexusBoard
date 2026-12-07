import test from "node:test";
import assert from "node:assert/strict";
import { makeActivity, makeActivities, activityTypes, byType, recent, describe } from "../data/sampleActivities.js";

test("sampleActivities.makeActivity 用例1：构造一条活动样本", () => {
  assert.deepEqual(makeActivity({type:'task.done'}).type, 'task.done');
});

test("sampleActivities.makeActivities 用例1：批量生成活动", () => {
  assert.deepEqual(makeActivities(3).length, 3);
});

test("sampleActivities.activityTypes 用例1：活动类型枚举", () => {
  assert.deepEqual(activityTypes().includes('task.done'), true);
});

test("sampleActivities.byType 用例1：按类型筛选活动", () => {
  assert.deepEqual(byType([{type:'task.done'},{type:'task.created'}], 'task.done').length, 1);
});

test("sampleActivities.recent 用例1：取最近 n 条（按 at 倒序）", () => {
  assert.deepEqual(recent([{at:'2026-01-01'},{at:'2026-01-03'}], 1).length, 1);
});

test("sampleActivities.describe 用例1：活动描述文本", () => {
  assert.deepEqual(describe({actor:'u1',type:'task.done'}), 'u1 · task.done');
});
