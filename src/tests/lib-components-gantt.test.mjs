import test from "node:test";
import assert from "node:assert/strict";
import { dayWidth, taskBar, timelineDays, dateToX, xToDate, criticalPath, overlapCount, ganttSummary, isTodayLineVisible, rowHeight } from "../components/gantt.js";

test("gantt.dayWidth 用例1：按缩放级别取日宽", () => {
  assert.deepEqual(dayWidth('day'), 44);
});

test("gantt.dayWidth 用例2：按缩放级别取日宽", () => {
  assert.deepEqual(dayWidth('month'), 12);
});

test("gantt.taskBar 用例1：任务条矩形", () => {
  assert.deepEqual(taskBar({start:'2026-01-01',end:'2026-01-02'},0,44).width, 88);
});

test("gantt.timelineDays 用例1：时间线日期序列", () => {
  assert.deepEqual(timelineDays('2026-01-01', 2).length, 2);
});

test("gantt.dateToX 用例1：日期转 X 坐标", () => {
  assert.deepEqual(dateToX('2026-01-03','2026-01-01',44), 88);
});

test("gantt.xToDate 用例1：X 坐标转日期", () => {
  assert.deepEqual(xToDate(88,'2026-01-01',44), '2026-01-03');
});

test("gantt.criticalPath 用例1：关键路径（最长链）", () => {
  assert.deepEqual(criticalPath([{from:'a',to:'b'}],['a','b'])[0], 'a');
});

test("gantt.overlapCount 用例1：重叠任务条数量", () => {
  assert.deepEqual(overlapCount([{x:0,width:10},{x:5,width:10}]), 1);
});

test("gantt.ganttSummary 用例1：甘特摘要", () => {
  assert.deepEqual(ganttSummary([{start:'a',end:'b'}]).withDates, 1);
});

test("gantt.isTodayLineVisible 用例1：今日线是否可见", () => {
  assert.deepEqual(isTodayLineVisible('2026-01-01','2026-01-10','2026-01-05'), true);
});

test("gantt.rowHeight 用例1：行高", () => {
  assert.deepEqual(rowHeight(true), 24);
});
