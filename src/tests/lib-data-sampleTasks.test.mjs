import test from "node:test";
import assert from "node:assert/strict";
import { makeTask, makeTasks, priorities, doneTasks, byPriority, tagSet, completionRate } from "../data/sampleTasks.js";

test("sampleTasks.makeTask 用例1：构造一个任务样本", () => {
  assert.deepEqual(makeTask({title:'X'}).title, 'X');
});

test("sampleTasks.makeTask 用例2：构造一个任务样本", () => {
  assert.deepEqual(makeTask().done, false);
});

test("sampleTasks.makeTasks 用例1：批量生成任务", () => {
  assert.deepEqual(makeTasks(2).length, 2);
});

test("sampleTasks.makeTasks 用例2：批量生成任务", () => {
  assert.deepEqual(makeTasks(0), []);
});

test("sampleTasks.priorities 用例1：优先级枚举", () => {
  assert.deepEqual(priorities()[3], 'urgent');
});

test("sampleTasks.doneTasks 用例1：筛选已完成任务", () => {
  assert.deepEqual(doneTasks([{done:true},{done:false}]).length, 1);
});

test("sampleTasks.byPriority 用例1：按优先级筛选", () => {
  assert.deepEqual(byPriority([{priority:'high'},{priority:'low'}], 'high').length, 1);
});

test("sampleTasks.tagSet 用例1：收集所有标签（去重）", () => {
  assert.deepEqual(tagSet([{tags:['a','b']},{tags:['b']}]), ['a','b']);
});

test("sampleTasks.completionRate 用例1：完成率（0~1）", () => {
  assert.deepEqual(completionRate([{done:true},{done:false}]), 0.5);
});

test("sampleTasks.completionRate 用例2：完成率（0~1）", () => {
  assert.deepEqual(completionRate([]), 0);
});
