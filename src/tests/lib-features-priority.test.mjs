import test from "node:test";
import assert from "node:assert/strict";
import { levels, rank, compare, sortTasks, isUrgent, normalize, label, highest, countByLevel, color } from "../features/priority.js";

test("priority.levels 用例1：优先级列表（高到低）", () => {
  assert.deepEqual(levels()[0], 'urgent');
});

test("priority.rank 用例1：优先级序号（越小越高）", () => {
  assert.deepEqual(rank('high'), 1);
});

test("priority.compare 用例1：比较两优先级（a 更高返回负）", () => {
  assert.deepEqual(compare('high','low') < 0, true);
});

test("priority.sortTasks 用例1：按优先级排序任务", () => {
  assert.deepEqual(sortTasks([{priority:'low'},{priority:'high'}]).map(t=>t.priority), ['high','low']);
});

test("priority.isUrgent 用例1：是否紧急", () => {
  assert.deepEqual(isUrgent({priority:'urgent'}), true);
});

test("priority.normalize 用例1：规范化优先级", () => {
  assert.deepEqual(normalize('x'), 'medium');
});

test("priority.normalize 用例2：规范化优先级", () => {
  assert.deepEqual(normalize('high'), 'high');
});

test("priority.label 用例1：优先级中文名", () => {
  assert.deepEqual(label('urgent'), '紧急');
});

test("priority.highest 用例1：最高优先级", () => {
  assert.deepEqual(highest([{priority:'low'},{priority:'high'}]), 'high');
});

test("priority.countByLevel 用例1：按优先级计数", () => {
  assert.deepEqual(countByLevel([{priority:'high'}]).high, 1);
});

test("priority.color 用例1：优先级颜色", () => {
  assert.deepEqual(color('urgent'), '#e00');
});
