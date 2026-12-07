import test from "node:test";
import assert from "node:assert/strict";
import { makeResource, workDays, personDays, availableHours, loadHours, utilization, isOverAllocated, freeHours, teamCapacity, shortfall, allocate, rebalance, capacitySummary } from "../../js/lib/capacity.js";

test("capacity.makeResource 用例1：构造资源", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(makeResource('u1').hoursPerDay, 8);
});

test("capacity.workDays 用例1：工作日数（排除周末）", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(workDays('2026-01-05','2026-01-09'), 5);
});

test("capacity.personDays 用例1：工时转人天", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(personDays(16), 2);
});

test("capacity.availableHours 用例1：资源可用工时", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(availableHours({hoursPerDay:6}, 5), 30);
});

test("capacity.loadHours 用例1：资源已分配工时", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(loadHours([{assignee:'u1',hours:4}],'u1'), 4);
});

test("capacity.utilization 用例1：利用率", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(utilization(5, 10), 0.5);
});

test("capacity.utilization 用例2：利用率", () => {
  // 断言第 2 组输入的输出符合预期
  assert.deepEqual(utilization(5, 0), 0);
});

test("capacity.isOverAllocated 用例1：是否超配", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(isOverAllocated(12, 10), true);
});

test("capacity.freeHours 用例1：剩余工时", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(freeHours(3, 10), 7);
});

test("capacity.teamCapacity 用例1：团队总容量", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(teamCapacity([{},{}], 1), 16);
});

test("capacity.shortfall 用例1：缺口工时", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(shortfall(20, 16), 4);
});

test("capacity.allocate 用例1：按顺序分配任务直至上限", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(allocate([{hours:3},{hours:5}],'u1',4).filter(t=>t.assignee).length, 1);
});

test("capacity.rebalance 用例1：把超载任务转给另一资源", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(rebalance([{assignee:'a'}],'a','b')[0].assignee, 'b');
});

test("capacity.capacitySummary 用例1：容量摘要", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(capacitySummary([{hours:4}],[{}],1).load, 4);
});
