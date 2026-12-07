import test from "node:test";
import assert from "node:assert/strict";
import { toISO, addDays, diffDays, startOfWeek, isWeekend, daysInMonth, isLeapYear, startOfMonth, endOfMonth, eachDay, clampDate } from "../utils/date.js";

test("date.toISO 用例1：把 Date 转成 YYYY-MM-DD", () => {
  assert.deepEqual(toISO(new Date(2026,0,5)), '2026-01-05');
});

test("date.toISO 用例2：把 Date 转成 YYYY-MM-DD", () => {
  assert.deepEqual(toISO('bad'), '');
});

test("date.addDays 用例1：加减天数，返回新 Date", () => {
  assert.deepEqual(toISO(addDays(new Date(2026,0,31), 1)), '2026-02-01');
});

test("date.addDays 用例2：加减天数，返回新 Date", () => {
  assert.deepEqual(toISO(addDays(new Date(2026,0,5), -1)), '2026-01-04');
});

test("date.diffDays 用例1：两个日期相差天数（b-a）", () => {
  assert.deepEqual(diffDays('2026-01-01','2026-01-04'), 3);
});

test("date.diffDays 用例2：两个日期相差天数（b-a）", () => {
  assert.deepEqual(diffDays('2026-01-04','2026-01-01'), -3);
});

test("date.startOfWeek 用例1：所在周的周一（本地时区）", () => {
  assert.deepEqual(toISO(startOfWeek('2026-01-07')), '2026-01-05');
});

test("date.startOfWeek 用例2：所在周的周一（本地时区）", () => {
  assert.deepEqual(toISO(startOfWeek('2026-01-05')), '2026-01-05');
});

test("date.isWeekend 用例1：是否周六或周日", () => {
  assert.deepEqual(isWeekend('2026-01-03'), true);
});

test("date.isWeekend 用例2：是否周六或周日", () => {
  assert.deepEqual(isWeekend('2026-01-05'), false);
});

test("date.daysInMonth 用例1：指定年月的天数（month 从 1 起）", () => {
  assert.deepEqual(daysInMonth(2024, 2), 29);
});

test("date.daysInMonth 用例2：指定年月的天数（month 从 1 起）", () => {
  assert.deepEqual(daysInMonth(2026, 2), 28);
});

test("date.isLeapYear 用例1：是否闰年", () => {
  assert.deepEqual(isLeapYear(2024), true);
});

test("date.isLeapYear 用例2：是否闰年", () => {
  assert.deepEqual(isLeapYear(1900), false);
});

test("date.startOfMonth 用例1：所在月第一天", () => {
  assert.deepEqual(toISO(startOfMonth('2026-01-19')), '2026-01-01');
});

test("date.endOfMonth 用例1：所在月最后一天", () => {
  assert.deepEqual(toISO(endOfMonth('2026-02-10')), '2026-02-28');
});

test("date.eachDay 用例1：生成 [start,end] 之间每天的 ISO 日期", () => {
  assert.deepEqual(eachDay('2026-01-01','2026-01-03'), ['2026-01-01','2026-01-02','2026-01-03']);
});

test("date.eachDay 用例2：生成 [start,end] 之间每天的 ISO 日期", () => {
  assert.deepEqual(eachDay('2026-01-03','2026-01-01'), []);
});

test("date.clampDate 用例1：把日期夹在 [min,max] 之间", () => {
  assert.deepEqual(toISO(clampDate('2026-01-01','2026-02-01','2026-03-01')), '2026-02-01');
});
