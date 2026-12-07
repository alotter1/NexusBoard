import test from "node:test";
import assert from "node:assert/strict";
import { capacity, assignedHours, utilization, isOverloaded, byUser, rebalance, demandByDay, teamCapacity, workloadSummary, freeCapacity } from "../features/workload.js";

test("workload.capacity 用例1：某人每日容量", () => {
  assert.deepEqual(capacity({capacity:6}), 6);
});

test("workload.capacity 用例2：某人每日容量", () => {
  assert.deepEqual(capacity({}), 8);
});

test("workload.assignedHours 用例1：某人分配工时合计", () => {
  assert.deepEqual(assignedHours([{assignee:'u1',hours:3}],'u1'), 3);
});

test("workload.utilization 用例1：利用率（0~1）", () => {
  assert.deepEqual(utilization([{assignee:'u1',hours:8}],'u1',2,8), 0.5);
});

test("workload.isOverloaded 用例1：是否超载", () => {
  assert.deepEqual(isOverloaded([{assignee:'u1',hours:40}],'u1',2,8), true);
});

test("workload.byUser 用例1：按负责人分组任务", () => {
  assert.deepEqual(byUser([{assignee:'u1'}]).u1.length, 1);
});

test("workload.rebalance 用例1：从一人转 count 条任务给另一人", () => {
  assert.deepEqual(rebalance([{assignee:'a'},{assignee:'a'}],'a','b',1).filter(t=>t.assignee==='b').length, 1);
});

test("workload.demandByDay 用例1：按日期统计工时需求", () => {
  assert.deepEqual(demandByDay([{due:'2026-01-01',hours:4}]).hasOwnProperty('2026-01-01'), true);
});

test("workload.teamCapacity 用例1：团队总容量", () => {
  assert.deepEqual(teamCapacity([{},{}],1,8), 16);
});

test("workload.workloadSummary 用例1：团队工作量摘要", () => {
  assert.deepEqual(workloadSummary([{assignee:'u1',hours:2}],[{id:'u1'}]).u1, 2);
});

test("workload.freeCapacity 用例1：剩余容量", () => {
  assert.deepEqual(freeCapacity([{assignee:'u1',hours:3}],'u1',1,8), 5);
});
