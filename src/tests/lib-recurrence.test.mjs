import test from "node:test";
import assert from "node:assert/strict";
import {
  parseDate,
  formatDate,
  addDays,
  addMonths,
  parseRule,
  nextOccurrence,
  expandOccurrences,
  describeRule,
} from "../../js/lib/recurrence.js";

test("parseDate：接受 YYYY-MM-DD 与 YYYYMMDD，拒绝非法日期", () => {
  assert.equal(formatDate(parseDate("2026-12-05")), "2026-12-05");
  assert.equal(formatDate(parseDate("20261205")), "2026-12-05");
  assert.equal(parseDate("2026-02-30"), null);
  assert.equal(parseDate("坏日期"), null);
});

test("formatDate：Date 与字符串互转", () => {
  assert.equal(formatDate(new Date(Date.UTC(2026, 0, 3))), "2026-01-03");
  assert.equal(formatDate(null), "");
});

test("addDays：跨月进位", () => {
  assert.equal(formatDate(addDays("2026-01-31", 1)), "2026-02-01");
  assert.equal(formatDate(addDays("2024-02-28", 1)), "2024-02-29");
});

test("addMonths：月末溢出回退到目标月最后一天", () => {
  assert.equal(formatDate(addMonths("2026-01-31", 1)), "2026-02-28");
  assert.equal(formatDate(addMonths("2024-01-31", 1)), "2024-02-29");
});

test("parseRule：对象形式补默认值", () => {
  const r = parseRule({ freq: "weekly" });
  assert.equal(r.freq, "WEEKLY");
  assert.equal(r.interval, 1);
  assert.deepEqual(r.byWeekday, []);
});

test("parseRule：字符串形式解析全部字段", () => {
  const r = parseRule("FREQ=WEEKLY;INTERVAL=2;BYDAY=MO,WE;UNTIL=20261231;COUNT=8");
  assert.equal(r.freq, "WEEKLY");
  assert.equal(r.interval, 2);
  assert.deepEqual(r.byWeekday, [1, 3]);
  assert.equal(r.until, "2026-12-31");
  assert.equal(r.count, 8);
});

test("parseRule：BYMONTHDAY 解析", () => {
  assert.deepEqual(parseRule("FREQ=MONTHLY;BYMONTHDAY=1,15").byMonthDay, [1, 15]);
});

test("parseRule：拒绝不支持的频率", () => {
  assert.throws(() => parseRule("FREQ=HOURLY"), /不支持的重复频率/);
});

test("parseRule：拒绝非法 BYDAY", () => {
  assert.throws(() => parseRule("FREQ=WEEKLY;BYDAY=XX"), /BYDAY 非法/);
});

test("parseRule：拒绝非法 INTERVAL", () => {
  assert.throws(() => parseRule("FREQ=DAILY;INTERVAL=0"), /INTERVAL 非法/);
});

test("nextOccurrence：每日隔 2 天", () => {
  assert.equal(nextOccurrence("2026-12-01", "FREQ=DAILY;INTERVAL=2", "2026-12-01"), "2026-12-03");
});

test("nextOccurrence：严格晚于 after，可跳到指定日期之后", () => {
  assert.equal(nextOccurrence("2026-12-01", "FREQ=DAILY", "2026-12-04"), "2026-12-05");
});

test("nextOccurrence：每周按 BYDAY 命中", () => {
  assert.equal(nextOccurrence("2026-12-01", "FREQ=WEEKLY;BYDAY=MO,WE", "2026-12-01"), "2026-12-02");
});

test("nextOccurrence：隔周只取偶数周", () => {
  assert.equal(nextOccurrence("2026-12-01", "FREQ=WEEKLY;INTERVAL=2;BYDAY=TU", "2026-12-01"), "2026-12-15");
});

test("nextOccurrence：每月固定日", () => {
  assert.equal(nextOccurrence("2026-12-05", "FREQ=MONTHLY;BYMONTHDAY=5", "2026-12-05"), "2027-01-05");
});

test("nextOccurrence：每月 30 号跳过不存在的二月", () => {
  assert.equal(nextOccurrence("2026-01-30", "FREQ=MONTHLY;BYMONTHDAY=30", "2026-01-30"), "2026-03-30");
});

test("nextOccurrence：每年同月同日", () => {
  assert.equal(nextOccurrence("2026-12-25", "FREQ=YEARLY", "2026-12-25"), "2027-12-25");
});

test("nextOccurrence：受 UNTIL 限制，到期后返回空串", () => {
  const rule = "FREQ=DAILY;UNTIL=20261202";
  assert.equal(nextOccurrence("2026-12-01", rule, "2026-12-01"), "2026-12-02");
  assert.equal(nextOccurrence("2026-12-01", rule, "2026-12-02"), "");
});

test("nextOccurrence：非法锚点返回空串", () => {
  assert.equal(nextOccurrence("不是日期", "FREQ=DAILY"), "");
});

test("nextOccurrence：接受对象规则", () => {
  assert.equal(nextOccurrence("2026-12-01", { freq: "DAILY", interval: 3 }, "2026-12-01"), "2026-12-04");
});

test("expandOccurrences：COUNT 从锚点当日算第一次", () => {
  assert.deepEqual(expandOccurrences("2026-12-01", "FREQ=DAILY;COUNT=3"), [
    "2026-12-01",
    "2026-12-02",
    "2026-12-03",
  ]);
});

test("expandOccurrences：按 from / to 截取区间", () => {
  assert.deepEqual(
    expandOccurrences("2026-12-01", "FREQ=DAILY", { from: "2026-12-03", to: "2026-12-04" }),
    ["2026-12-03", "2026-12-04"]
  );
});

test("expandOccurrences：UNTIL 与 COUNT 同时出现以先到者为准", () => {
  assert.deepEqual(
    expandOccurrences("2026-12-01", "FREQ=DAILY;UNTIL=20261202;COUNT=9"),
    ["2026-12-01", "2026-12-02"]
  );
});

test("expandOccurrences：limit 防止无限展开", () => {
  assert.equal(expandOccurrences("2026-12-01", "FREQ=DAILY", { limit: 4 }).length, 4);
});

test("describeRule：中文摘要含频率与星期", () => {
  assert.equal(describeRule("FREQ=DAILY;INTERVAL=2"), "每 2 天");
  assert.match(describeRule("FREQ=WEEKLY;BYDAY=MO,WE"), /每周（周一、周三）/);
});

test("describeRule：带 COUNT 的摘要", () => {
  assert.equal(describeRule("FREQ=DAILY;COUNT=5"), "每天，共 5 次");
});
