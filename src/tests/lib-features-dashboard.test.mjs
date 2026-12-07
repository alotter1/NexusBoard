import test from "node:test";
import assert from "node:assert/strict";
import { statusCounts, priorityCounts, completionRate, overdueTasks, dueSoon, workloadByUser, tagFrequency, weeklyTrend, summaryCards, healthScore } from "../features/dashboard.js";

test("dashboard.statusCounts 用例1：按完成状态计数", () => {
  assert.deepEqual(statusCounts([{done:true},{}]), {'done':1,'todo':1});
});

test("dashboard.priorityCounts 用例1：按优先级计数", () => {
  assert.deepEqual(priorityCounts([{priority:'high'}]).high, 1);
});

test("dashboard.completionRate 用例1：完成率", () => {
  assert.deepEqual(completionRate([{done:true},{done:false}]), 0.5);
});

test("dashboard.overdueTasks 用例1：逾期任务", () => {
  assert.deepEqual(overdueTasks([{due:'2026-01-01'},{}],'2026-01-02').length, 1);
});

test("dashboard.dueSoon 用例1：临近截止任务", () => {
  assert.deepEqual(dueSoon([{due:'2026-01-03'}],'2026-01-01','2026-01-07').length, 1);
});

test("dashboard.workloadByUser 用例1：按负责人统计任务数", () => {
  assert.deepEqual(workloadByUser([{assignee:'u1'}]).u1, 1);
});

test("dashboard.tagFrequency 用例1：标签频次", () => {
  assert.deepEqual(tagFrequency([{tags:['a','a']}]).a, 2);
});

test("dashboard.weeklyTrend 用例1：近 n 天活动趋势", () => {
  assert.deepEqual(weeklyTrend([{at:'2026-01-01'},{at:'2026-01-02'}], 1).length, 1);
});

test("dashboard.summaryCards 用例1：统计卡数据", () => {
  assert.deepEqual(summaryCards([{done:true}]).total, 1);
});

test("dashboard.healthScore 用例1：健康分（0~1）", () => {
  assert.deepEqual(healthScore([{done:true}],'2026-01-02'), 1);
});
