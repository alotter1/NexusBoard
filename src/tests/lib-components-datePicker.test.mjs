import test from "node:test";
import assert from "node:assert/strict";
import { parseInput, isValidDate, minDate, maxDate, clampDate, rangeLabel, quickRanges, formatDisplay, isRangeValid, todayValue } from "../components/datePicker.js";

test("datePicker.parseInput 用例1：解析日期输入为 YYYY-MM-DD", () => {
  assert.deepEqual(parseInput('2026-01-05'), '2026-01-05');
});

test("datePicker.parseInput 用例2：解析日期输入为 YYYY-MM-DD", () => {
  assert.deepEqual(parseInput('bad'), '');
});

test("datePicker.isValidDate 用例1：是否合法日期", () => {
  assert.deepEqual(isValidDate('2026-01-05'), true);
});

test("datePicker.isValidDate 用例2：是否合法日期", () => {
  assert.deepEqual(isValidDate('x'), false);
});

test("datePicker.minDate 用例1：取较早日期", () => {
  assert.deepEqual(minDate('2026-01-05','2026-01-03'), '2026-01-03');
});

test("datePicker.maxDate 用例1：取较晚日期", () => {
  assert.deepEqual(maxDate('2026-01-05','2026-01-03'), '2026-01-05');
});

test("datePicker.clampDate 用例1：夹取日期范围", () => {
  assert.deepEqual(clampDate('2026-01-01','2026-02-01','2026-03-01'), '2026-02-01');
});

test("datePicker.rangeLabel 用例1：区间文本", () => {
  assert.deepEqual(rangeLabel('a','b'), 'a ~ b');
});

test("datePicker.quickRanges 用例1：快捷日期区间", () => {
  assert.deepEqual(quickRanges().length, 3);
});

test("datePicker.formatDisplay 用例1：显示用日期文本", () => {
  assert.deepEqual(formatDisplay('2026-01-05'), '2026/01/05');
});

test("datePicker.isRangeValid 用例1：区间是否有效", () => {
  assert.deepEqual(isRangeValid('a','b'), true);
});

test("datePicker.isRangeValid 用例2：区间是否有效", () => {
  assert.deepEqual(isRangeValid('b','a'), false);
});

test("datePicker.todayValue 用例1：今天的日期键", () => {
  assert.deepEqual(todayValue(0), '1970-01-01');
});
