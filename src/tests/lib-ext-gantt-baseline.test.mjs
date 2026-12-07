/**
 * lib-ext-gantt-baseline.test — gantt-baseline 扩展能力的回归单测
 * 由 scripts/gen-lib-ext.mjs 生成；解构导出以兼容函数作为值传递的用例。
 */
import test from "node:test";
import assert from "node:assert/strict";
import * as ns from "../../js/lib/gantt-baseline.js";

const { makeBaseline, baselineOf, dateShift, isDelayed, deviations, delayCount, histogram, peakDay, baselineSummary, compareBaselines, taskById, baselineCount, avgShift, maxShift, onTimeCount, earlyCount, baselineLabel, taskStatus, shiftHistogram, baselineHealth } = ns;

test("gantt-baseline.taskById：按 id 取任务", () => {
  assert.deepEqual(taskById([{id:"a"}], "a").id, "a");
});

test("gantt-baseline.taskById：按 id 取任务", () => {
  assert.deepEqual(taskById([], "a"), null);
});

test("gantt-baseline.baselineCount：基线任务数", () => {
  assert.deepEqual(baselineCount({tasks:[1,2]}), 2);
});

test("gantt-baseline.baselineCount：基线任务数", () => {
  assert.deepEqual(baselineCount({}), 0);
});

test("gantt-baseline.avgShift：平均偏差天数", () => {
  assert.deepEqual(typeof avgShift({tasks:[]}, []), "number");
});

test("gantt-baseline.avgShift：平均偏差天数", () => {
  assert.deepEqual(avgShift({tasks:[]}, []), 0);
});

test("gantt-baseline.maxShift：最大偏差天数", () => {
  assert.deepEqual(maxShift({tasks:[]}, []), 0);
});

test("gantt-baseline.maxShift：最大偏差天数", () => {
  assert.deepEqual(typeof maxShift({tasks:[]}, []), "number");
});

test("gantt-baseline.onTimeCount：按期任务数", () => {
  assert.deepEqual(onTimeCount({tasks:[]}, []), 0);
});

test("gantt-baseline.onTimeCount：按期任务数", () => {
  assert.deepEqual(typeof onTimeCount({tasks:[]}, []), "number");
});

test("gantt-baseline.earlyCount：提前任务数", () => {
  assert.deepEqual(earlyCount({tasks:[]}, []), 0);
});

test("gantt-baseline.earlyCount：提前任务数", () => {
  assert.deepEqual(typeof earlyCount({tasks:[]}, []), "number");
});

test("gantt-baseline.baselineLabel：基线显示名", () => {
  assert.deepEqual(baselineLabel("V1"), "V1");
});

test("gantt-baseline.baselineLabel：基线显示名", () => {
  assert.deepEqual(baselineLabel(""), "未命名基线");
});

test("gantt-baseline.taskStatus：由偏差判定状态", () => {
  assert.deepEqual(taskStatus(2), "delayed");
});

test("gantt-baseline.taskStatus：由偏差判定状态", () => {
  assert.deepEqual(taskStatus(0), "onTime");
});

test("gantt-baseline.shiftHistogram：偏差分布", () => {
  assert.deepEqual(Object.keys(shiftHistogram({tasks:[]}, [])).length, 0);
});

test("gantt-baseline.shiftHistogram：偏差分布", () => {
  assert.deepEqual(typeof shiftHistogram({tasks:[]}, []), "object");
});

test("gantt-baseline.baselineHealth：基线健康摘要", () => {
  assert.deepEqual(baselineHealth({tasks:[]}, []).total, 0);
});

test("gantt-baseline.baselineHealth：基线健康摘要", () => {
  assert.deepEqual(typeof baselineHealth({tasks:[]}, []), "object");
});
