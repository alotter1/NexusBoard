/**
 * db-sort.js 单元测试：自动排序与上下翻页的纯逻辑。
 * 重点在「用户以为理所当然、实现却容易写错」的边界：空值位置、数字字符串、
 * 优先级不是字典序、中文数字感知、稳定排序、页码越界。
 */
import test from "node:test";
import assert from "node:assert/strict";

import { friendlyColumn, compareCell, sortRows, paginate } from "../../js/lib/db-sort.js";

/* ---------- 列名友好化 ---------- */
test("常见英文列名翻成「序号 / 优先级 / 逾期 / 已完成」", () => {
  assert.equal(friendlyColumn("code"), "序号");
  assert.equal(friendlyColumn("PRIORITY"), "优先级");
  assert.equal(friendlyColumn("is_overdue"), "逾期");
  assert.equal(friendlyColumn("completed_at"), "已完成");
  assert.equal(friendlyColumn("days_late"), "逾期天数");
});

test("已经是中文、带别名空格或认不出的列名原样返回", () => {
  assert.equal(friendlyColumn("任务总数"), "任务总数");
  assert.equal(friendlyColumn("  assignee  "), "负责人");
  assert.equal(friendlyColumn("weird_col_42"), "weird_col_42");
  assert.equal(friendlyColumn(null), "");
});

/* ---------- 单值比较 ---------- */
test("空值恒排最后，与升降序无关", () => {
  assert.equal(compareCell(null, "x"), 1);
  assert.equal(compareCell("x", null), -1);
  assert.equal(compareCell(null, undefined), 0);
  assert.equal(compareCell("", 0), 1);
});

test("纯数字按数值比较，不做字典序", () => {
  assert.ok(compareCell("2", "10") < 0);
  assert.ok(compareCell("-3", "1") < 0);
  assert.equal(compareCell("7", 7), 0);
  assert.ok(compareCell("3.5", "3.2") > 0);
});

test("优先级按 P0→P3 / 紧急→低，不是字典序", () => {
  assert.ok(compareCell("P0", "P2") < 0);
  assert.ok(compareCell("高", "低") < 0);
  assert.ok(compareCell("紧急", "中") < 0);
  assert.equal(compareCell("P1", "高"), 0);
});

test("布尔与是否类标记按真假排", () => {
  assert.ok(compareCell("false", "true") < 0);
  assert.ok(compareCell("未完成", "已完成") < 0);
  assert.ok(compareCell("否", "是") < 0);
});

test("ISO 日期按时间先后", () => {
  assert.ok(compareCell("2026-01-09", "2026-12-01") < 0);
  assert.ok(compareCell("2026-01-09 08:00:00", "2026-01-09 10:30:00") < 0);
});

test("中文字符串数字感知：任务2 在 任务10 前面", () => {
  assert.ok(compareCell("任务2", "任务10") < 0);
  assert.ok(compareCell("第2页", "第10页") < 0);
});

/* ---------- 稳定排序 ---------- */
test("按列索引升序 / 降序都能排", () => {
  const rows = [[3, "c"], [1, "a"], [2, "b"]];
  assert.deepEqual(sortRows(rows, { key: 0, dir: "asc" }), [[1, "a"], [2, "b"], [3, "c"]]);
  assert.deepEqual(sortRows(rows, { key: 0, dir: "desc" }), [[3, "c"], [2, "b"], [1, "a"]]);
});

test("降序时空值仍然垫底", () => {
  const rows = [["a"], [null], ["c"], [undefined]];
  const out = sortRows(rows, { key: 0, dir: "desc" });
  assert.deepEqual(out.slice(0, 2), [["c"], ["a"]]);
  assert.deepEqual(out.slice(2), [[null], [undefined]]);
});

test("同值保持原有相对次序（稳定，不会重排跳位）", () => {
  const rows = [
    { v: 1, id: "x" }, { v: 2, id: "y" }, { v: 1, id: "z" }, { v: 1, id: "w" },
  ];
  assert.deepEqual(sortRows(rows, { get: (r) => r.v }).map((r) => r.id), ["x", "z", "w", "y"]);
});

test("get 取值与 tie 附加次序都生效", () => {
  const rows = [
    { v: 1, order: 3 }, { v: 1, order: 1 }, { v: 0, order: 9 },
  ];
  const out = sortRows(rows, { get: (r) => r.v, tie: (a, b) => a.order - b.order });
  assert.deepEqual(out.map((r) => r.order), [9, 1, 3]);
});

test("可换比较器：任务列表沿用字典序，不被结果表的拼音 / 数字感知规则带偏", () => {
  const rows = ["灰度发布", "用户访谈", "E2E 改写后的任务"];
  const simple = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
  assert.deepEqual(sortRows(rows, { compare: simple }), ["E2E 改写后的任务", "灰度发布", "用户访谈"]);
});

test("未给 key / get 时按整行比较，且不改动原数组", () => {
  const rows = [3, 1, 2];
  const out = sortRows(rows, { dir: "asc" });
  assert.deepEqual(out, [1, 2, 3]);
  assert.deepEqual(rows, [3, 1, 2]);
});

test("非数组输入与非法方向不崩", () => {
  assert.deepEqual(sortRows(null), []);
  assert.deepEqual(sortRows([{ v: 2 }, { v: 1 }], { get: (r) => r.v, dir: "??" })
    .map((r) => r.v), [1, 2]);
});

/* ---------- 上下翻页 ---------- */
test("分页返回当前页行、总页数与总行数", () => {
  const rows = Array.from({ length: 25 }, (_, i) => i);
  const p = paginate(rows, { page: 2, pageSize: 10 });
  assert.deepEqual(p.rows, [10, 11, 12, 13, 14, 15, 16, 17, 18, 19]);
  assert.equal(p.page, 2);
  assert.equal(p.totalPages, 3);
  assert.equal(p.total, 25);
  assert.equal(p.start, 10);
});

test("最后一页不足一页时只给剩下的行", () => {
  const p = paginate([1, 2, 3, 4, 5], { page: 3, pageSize: 2 });
  assert.deepEqual(p.rows, [5]);
  assert.equal(p.totalPages, 3);
});

test("页码越界会被夹回合法范围，不给空页", () => {
  assert.equal(paginate([1, 2, 3], { page: 99 }).page, 1);
  assert.equal(paginate([1, 2, 3], { page: -5 }).page, 1);
  assert.equal(paginate([1, 2, 3], { page: 0, pageSize: 2 }).page, 1);
});

test("空结果集至少有一页，行数为 0", () => {
  const p = paginate([], { page: 1 });
  assert.deepEqual(p.rows, []);
  assert.equal(p.totalPages, 1);
  assert.equal(p.total, 0);
});

test("pageSize 非法时退回 12，不会除零", () => {
  assert.equal(paginate(Array.from({ length: 13 }, (_, i) => i), { pageSize: 0 }).totalPages, 2);
  assert.equal(paginate(null).pageSize, 12);
});
