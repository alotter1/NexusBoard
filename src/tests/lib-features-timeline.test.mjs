import test from "node:test";
import assert from "node:assert/strict";
import { makeEvent, sortByStart, overlaps, durationDays, eventsOn, laneAssign, rangeOf, weekendCount, timelineSummary, normalizeEvent } from "../features/timeline.js";

test("timeline.makeEvent 用例1：构造时间线事件", () => {
  assert.deepEqual(makeEvent('A','2026-01-01','2026-01-02').label, 'A');
});

test("timeline.sortByStart 用例1：按开始时间排序", () => {
  assert.deepEqual(sortByStart([{start:'b'},{start:'a'}]).map(e=>e.start), ['a','b']);
});

test("timeline.overlaps 用例1：两事件是否重叠", () => {
  assert.deepEqual(overlaps({start:'1',end:'3'},{start:'2',end:'4'}), true);
});

test("timeline.durationDays 用例1：事件持续天数", () => {
  assert.deepEqual(durationDays({start:'2026-01-01',end:'2026-01-03'}), 3);
});

test("timeline.eventsOn 用例1：某天发生的事件", () => {
  assert.deepEqual(eventsOn([{start:'2026-01-01',end:'2026-01-05'}],'2026-01-03').length, 1);
});

test("timeline.laneAssign 用例1：为事件分配泳道（贪心）", () => {
  assert.deepEqual(laneAssign([{start:'1',end:'3'},{start:'2',end:'4'}]).length, 2);
});

test("timeline.rangeOf 用例1：时间线整体范围", () => {
  assert.deepEqual(rangeOf([{start:'a',end:'z'}]).start, 'a');
});

test("timeline.weekendCount 用例1：区间内周末天数", () => {
  assert.deepEqual(weekendCount('2026-01-03','2026-01-04'), 2);
});

test("timeline.timelineSummary 用例1：时间线摘要", () => {
  assert.deepEqual(timelineSummary([{start:'1',end:'2'}]).total, 1);
});

test("timeline.normalizeEvent 用例1：规范化事件字段", () => {
  assert.deepEqual(normalizeEvent({label:'A'}).end, '');
});
