import test from "node:test";
import assert from "node:assert/strict";
import { makeBaseline, baselineOf, dateShift, isDelayed, deviations, delayCount, histogram, peakDay, baselineSummary, compareBaselines } from "../../js/lib/gantt-baseline.js";

test("gantt-baseline.makeBaseline 用例1：冻结当前任务为基线", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(makeBaseline([{id:'t1'}],'V1').tasks.length, 1);
});

test("gantt-baseline.baselineOf 用例1：取某任务基线", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(baselineOf({tasks:[{id:'t1'}]},'t1').id, 't1');
});

test("gantt-baseline.dateShift 用例1：日期偏差天数（正=延后）", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(dateShift({start:'2026-01-01'},{start:'2026-01-03'}), 2);
});

test("gantt-baseline.isDelayed 用例1：是否延期", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(isDelayed({start:'2026-01-01'},{start:'2026-01-03'}), true);
});

test("gantt-baseline.deviations 用例1：全部任务偏差", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(deviations({tasks:[{id:'t1',start:'2026-01-01'}]},[{id:'t1',start:'2026-01-02'}])[0].shift, 1);
});

test("gantt-baseline.delayCount 用例1：延期任务数", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(delayCount({tasks:[{id:'t1',start:'2026-01-01'}]},[{id:'t1',start:'2026-01-02'}]), 1);
});

test("gantt-baseline.histogram 用例1：资源直方图（按开始日分桶）", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(histogram([{start:'2026-01-01',hours:4}]).hasOwnProperty('2026-01-01'), true);
});

test("gantt-baseline.peakDay 用例1：负载最高日", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(peakDay({a:1,b:5}), 'b');
});

test("gantt-baseline.baselineSummary 用例1：基线摘要", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(baselineSummary({tasks:[{id:'t1',start:'2026-01-01'}]},[{id:'t1',start:'2026-01-02'}]).delayed, 1);
});

test("gantt-baseline.compareBaselines 用例1：两份基线差异任务数", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(compareBaselines({tasks:[{id:'t1',start:'2026-01-01'}]},{tasks:[{id:'t1',start:'2026-01-02'}]}), 1);
});
