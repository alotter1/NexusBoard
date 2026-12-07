import test from "node:test";
import assert from "node:assert/strict";
import { makeTask, complete, reopen, toggleDone, addSubtask, subtaskProgress, moveToColumn, setPriority, taskSummary, isOverdue, cloneTask, normalizeTask } from "../features/task.js";

test("task.makeTask 用例1：构造任务", () => {
  assert.deepEqual(makeTask('X').title, 'X');
});

test("task.complete 用例1：标记完成", () => {
  assert.deepEqual(complete({}).done, true);
});

test("task.reopen 用例1：重新打开", () => {
  assert.deepEqual(reopen({done:true}).done, false);
});

test("task.toggleDone 用例1：切换完成状态", () => {
  assert.deepEqual(toggleDone({done:true}).done, false);
});

test("task.addSubtask 用例1：添加子任务", () => {
  assert.deepEqual(addSubtask({},'子').subtasks.length, 1);
});

test("task.subtaskProgress 用例1：子任务完成进度", () => {
  assert.deepEqual(subtaskProgress({subtasks:[{done:true},{}]}), 0.5);
});

test("task.moveToColumn 用例1：移动到列（联动完成态）", () => {
  assert.deepEqual(moveToColumn({},'已完成').done, true);
});

test("task.moveToColumn 用例2：移动到列（联动完成态）", () => {
  assert.deepEqual(moveToColumn({done:true},'待办').done, false);
});

test("task.setPriority 用例1：设置优先级", () => {
  assert.deepEqual(setPriority({},'high').priority, 'high');
});

test("task.taskSummary 用例1：任务摘要", () => {
  assert.deepEqual(taskSummary({id:'t1',title:'A',done:true}), 't1 A ✓');
});

test("task.isOverdue 用例1：是否逾期", () => {
  assert.deepEqual(isOverdue({due:'2026-01-01'},'2026-01-02'), true);
});

test("task.cloneTask 用例1：克隆任务（新 id）", () => {
  assert.deepEqual(cloneTask({id:'t1',done:true},'t2').id, 't2');
});

test("task.normalizeTask 用例1：规范化任务字段", () => {
  assert.deepEqual(normalizeTask({title:'A'}).priority, 'medium');
});
