import test from "node:test";
import assert from "node:assert/strict";
import { monthGrid, toKey, tasksOn, isToday, isWeekendCell, eventBadges, monthLabel, shiftMonth, overdueCount, cellClass } from "../components/calendar.js";

test("calendar.monthGrid 用例1：生成月历网格（42 格）", () => {
  assert.deepEqual(monthGrid(2026, 1).length, 42);
});

test("calendar.monthGrid 用例2：生成月历网格（42 格）", () => {
  assert.deepEqual(monthGrid(2026, 1)[0].inMonth, false);
});

test("calendar.toKey 用例1：日期键 YYYY-MM-DD", () => {
  assert.deepEqual(toKey(new Date(2026,0,5)), '2026-01-05');
});

test("calendar.tasksOn 用例1：某日的任务", () => {
  assert.deepEqual(tasksOn([{due:'2026-01-05'}],'2026-01-05').length, 1);
});

test("calendar.isToday 用例1：是否今天", () => {
  assert.deepEqual(isToday('2026-01-05','2026-01-05'), true);
});

test("calendar.isWeekendCell 用例1：是否周末格", () => {
  assert.deepEqual(isWeekendCell(new Date(2026,0,3)), true);
});

test("calendar.eventBadges 用例1：日历事件标记（按日期分组）", () => {
  assert.deepEqual(eventBadges([{due:'2026-01-05'}]).hasOwnProperty('2026-01-05'), true);
});

test("calendar.monthLabel 用例1：月份中文标签", () => {
  assert.deepEqual(monthLabel(2026, 1), '2026年1月');
});

test("calendar.shiftMonth 用例1：月份偏移", () => {
  assert.deepEqual(shiftMonth(2026, 1, 1), {'year':2026,'month':2});
});

test("calendar.shiftMonth 用例2：月份偏移", () => {
  assert.deepEqual(shiftMonth(2026, 1, -1).year, 2025);
});

test("calendar.overdueCount 用例1：逾期任务数", () => {
  assert.deepEqual(overdueCount([{due:'2026-01-01'}],'2026-01-02'), 1);
});

test("calendar.cellClass 用例1：日期格类名", () => {
  assert.deepEqual(cellClass({inMonth:true,date:new Date(2026,0,3)},'2026-01-05').includes('weekend'), true);
});
