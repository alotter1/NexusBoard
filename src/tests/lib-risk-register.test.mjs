import test from "node:test";
import assert from "node:assert/strict";
import {
  KINDS,
  LEVELS,
  LEVEL_LABEL,
  collectRisks,
  levelScore,
  sortRisks,
  summarize,
  topRisks,
} from "../../js/lib/risk-register.js";

const NOW = new Date("2026-12-07T10:00:00+08:00").getTime();
const DAY = 86400000;
const COLUMNS = [
  { id: "todo", name: "待办", wip: 0 },
  { id: "doing", name: "进行中", wip: 2 },
  { id: "done", name: "已完成", wip: 0 },
];

const task = (over = {}) => ({
  id: "t1",
  title: "任务",
  columnId: "todo",
  priority: "medium",
  assignee: "",
  due: "",
  createdAt: NOW,
  completedAt: null,
  archived: false,
  ...over,
});

test("空输入不抛错，返回空清单", () => {
  assert.deepEqual(collectRisks(), []);
  assert.deepEqual(collectRisks({}), []);
});

test("逾期：按天数分三档", () => {
  const one = collectRisks({ tasks: [task({ due: "2026-12-06" })], columns: COLUMNS, now: NOW });
  assert.equal(one[0].kind, "overdue");
  assert.equal(one[0].level, "medium");

  const five = collectRisks({ tasks: [task({ due: "2026-12-02" })], columns: COLUMNS, now: NOW });
  assert.equal(five[0].level, "high");

  const ten = collectRisks({ tasks: [task({ due: "2026-11-27" })], columns: COLUMNS, now: NOW });
  assert.equal(ten[0].level, "critical");
});

test("逾期：已完成 / 已归档都不算风险", () => {
  assert.deepEqual(collectRisks({ tasks: [task({ due: "2026-11-01", completedAt: NOW })], columns: COLUMNS, now: NOW }), []);
  assert.deepEqual(collectRisks({ tasks: [task({ due: "2026-11-01", archived: true })], columns: COLUMNS, now: NOW }), []);
});

test("今天到期不算逾期", () => {
  const risks = collectRisks({ tasks: [task({ due: "2026-12-07", columnId: "doing" })], columns: COLUMNS, now: NOW });
  assert.equal(risks.some((r) => r.kind === "overdue"), false);
});

test("无人认领：紧急比高更严重", () => {
  const urgent = collectRisks({ tasks: [task({ priority: "urgent" })], columns: COLUMNS, now: NOW });
  assert.equal(urgent[0].kind, "unassigned");
  assert.equal(urgent[0].level, "high");

  const high = collectRisks({ tasks: [task({ priority: "high" })], columns: COLUMNS, now: NOW });
  assert.equal(high[0].level, "medium");

  const low = collectRisks({ tasks: [task({ priority: "low" })], columns: COLUMNS, now: NOW });
  assert.equal(low.length, 0);
});

test("有人认领就不报无人认领", () => {
  assert.deepEqual(collectRisks({ tasks: [task({ priority: "urgent", assignee: "小林" })], columns: COLUMNS, now: NOW }), []);
});

test("停滞：超过阈值才报，且在末列不报", () => {
  const old = { createdAt: NOW - 30 * DAY, updatedAt: NOW - 20 * DAY };
  const mid = collectRisks({ tasks: [task({ ...old, columnId: "todo" })], columns: COLUMNS, now: NOW });
  assert.equal(mid[0].kind, "stalled");

  const fresh = collectRisks({ tasks: [task({ updatedAt: NOW - 2 * DAY })], columns: COLUMNS, now: NOW });
  assert.equal(fresh.some((r) => r.kind === "stalled"), false);

  const nearDone = collectRisks({ tasks: [task({ ...old, columnId: "done" })], columns: COLUMNS, now: NOW });
  assert.equal(nearDone.some((r) => r.kind === "stalled"), false);
});

test("停滞：阈值参数可调，翻倍按高处理", () => {
  const t = task({ createdAt: NOW - 40 * DAY, updatedAt: NOW - 30 * DAY });
  assert.equal(collectRisks({ tasks: [t], columns: COLUMNS, now: NOW, stalledDays: 60 }).length, 0);
  assert.equal(collectRisks({ tasks: [t], columns: COLUMNS, now: NOW, stalledDays: 10 })[0].level, "high");
});

test("临近截止：三天内且停在首列才报", () => {
  const soon = collectRisks({ tasks: [task({ due: "2026-12-09", columnId: "todo" })], columns: COLUMNS, now: NOW });
  assert.equal(soon[0].kind, "dueSoon");

  const moved = collectRisks({ tasks: [task({ due: "2026-12-09", columnId: "doing" })], columns: COLUMNS, now: NOW });
  assert.equal(moved.some((r) => r.kind === "dueSoon"), false);

  const far = collectRisks({ tasks: [task({ due: "2026-12-20", columnId: "todo" })], columns: COLUMNS, now: NOW });
  assert.equal(far.some((r) => r.kind === "dueSoon"), false);
});

test("孤儿任务：所属列不存在时报高风险", () => {
  const risks = collectRisks({ tasks: [task({ columnId: "ghost" })], columns: COLUMNS, now: NOW });
  assert.equal(risks[0].kind, "orphan");
  assert.equal(risks[0].level, "high");
  assert.match(risks[0].detail, /不会出现在任何一列/);
});

test("WIP 超限：超一倍算严重，且只数未完成", () => {
  const five = Array.from({ length: 5 }, (_, i) => task({ id: `d${i}`, columnId: "doing" }));
  const over = collectRisks({ tasks: five, columns: COLUMNS, now: NOW }).filter((r) => r.kind === "overWip");
  assert.equal(over.length, 1);
  assert.equal(over[0].level, "critical");
  assert.equal(over[0].columnId, "doing");

  const two = collectRisks({ tasks: five.slice(0, 3), columns: COLUMNS, now: NOW }).filter((r) => r.kind === "overWip");
  assert.equal(two[0].level, "high");

  const within = collectRisks({ tasks: five.slice(0, 2), columns: COLUMNS, now: NOW });
  assert.equal(within.some((r) => r.kind === "overWip"), false);
});

test("同一个任务可以同时命中多条规则", () => {
  const risks = collectRisks({
    tasks: [task({ priority: "urgent", due: "2026-11-20", updatedAt: NOW - 30 * DAY, columnId: "todo" })],
    columns: COLUMNS,
    now: NOW,
  });
  const kinds = risks.map((r) => r.kind);
  assert.ok(kinds.includes("overdue"));
  assert.ok(kinds.includes("unassigned"));
  assert.ok(kinds.includes("stalled"));
});

test("排序：严重在前，同级按种类固定", () => {
  const risks = collectRisks({
    tasks: [
      task({ id: "a", due: "2026-12-06", columnId: "doing" }),
      task({ id: "b", due: "2026-11-01", columnId: "doing" }),
    ],
    columns: COLUMNS,
    now: NOW,
  });
  assert.equal(risks[0].taskId, "b");
  const again = collectRisks({
    tasks: [
      task({ id: "b", due: "2026-11-01", columnId: "doing" }),
      task({ id: "a", due: "2026-12-06", columnId: "doing" }),
    ],
    columns: COLUMNS,
    now: NOW,
  });
  assert.deepEqual(risks.map((r) => r.id), again.map((r) => r.id));
});

test("等级常量与分值自洽", () => {
  assert.deepEqual(LEVELS, ["low", "medium", "high", "critical"]);
  for (const level of LEVELS) {
    assert.ok(LEVEL_LABEL[level]);
    assert.equal(levelScore(level) > 0, true);
  }
  assert.equal(levelScore("unknown"), 0);
  for (const kind of Object.keys(KINDS)) assert.ok(KINDS[kind]);
});

test("summarize 计数与最严重等级", () => {
  const risks = collectRisks({
    tasks: [task({ id: "a", due: "2026-11-01" }), task({ id: "b", priority: "high" })],
    columns: COLUMNS,
    now: NOW,
  });
  const s = summarize(risks);
  assert.equal(s.total, risks.length);
  assert.equal(s.worst, "critical");
  assert.equal(s.byLevel.critical, 1);
  assert.deepEqual(summarize([]), { total: 0, byLevel: { low: 0, medium: 0, high: 0, critical: 0 }, worst: "" });
});

test("topRisks 截断并给出剩余条数", () => {
  const many = Array.from({ length: 8 }, (_, i) => task({ id: `x${i}`, due: "2026-11-01" }));
  const risks = collectRisks({ tasks: many, columns: COLUMNS, now: NOW });
  const { items, rest } = topRisks(risks, 5);
  assert.equal(items.length, 5);
  assert.equal(rest, risks.length - 5);
  assert.deepEqual(topRisks(risks, 0), { items: [], rest: risks.length });
});

test("sortRisks 不改输入数组", () => {
  const list = [{ id: "a", kind: "stalled", level: "low" }, { id: "b", kind: "overdue", level: "critical" }];
  sortRisks(list);
  assert.equal(list[0].id, "a");
});
