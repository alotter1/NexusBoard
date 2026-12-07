import test from "node:test";
import assert from "node:assert/strict";
import { runRules, validateRule, matchTrigger, describeRule, MAX_CHAIN } from "../../js/lib/automation.js";
import { checkTransition, normalizeWorkflow, fieldLabel } from "../../js/lib/workflow.js";
import { auditProject, summarize, autoFix } from "../../js/lib/health.js";
import { summarize as sumWork, formatWeekly, weekRange, formatDuration, activeSeconds } from "../../js/lib/worklog.js";
import { validateDef, keyFromLabel, coerceValue, missingRequired, cardChips, displayValue } from "../../js/lib/customfields.js";
import {
  pushNotification, visibleTo, unreadCount, markAllRead, mentionNames,
  mentionNotifications, dueReminders, mergeNotifications,
} from "../../js/lib/notifications.js";

const COLUMNS = [
  { id: "c1", name: "待办" },
  { id: "c2", name: "进行中" },
  { id: "c3", name: "已完成" },
];
const CTX = { columns: COLUMNS, now: new Date("2026-12-02T10:00:00").getTime(), customFields: [] };

const baseTask = () => ({
  id: "t1", code: "NB-1", title: "登录页改版", priority: "high", assignee: "",
  tags: [], due: "", estimate: 0, columnId: "c1", subtasks: [], blockedBy: [],
  fields: {}, comments: [], activity: [], archived: false, completedAt: null,
});

test("automation：触发 + 条件 + 动作，并支持规则连锁", () => {
  const rules = [
    {
      id: "r1", name: "高优打标", enabled: true, trigger: { type: "task.created" },
      conditions: [{ field: "priority", op: "=", value: "high" }],
      actions: [{ type: "addTag", value: "重点" }, { type: "setDue", value: "3" }],
    },
    {
      id: "r2", name: "重点通知", enabled: true, trigger: { type: "task.created" },
      conditions: [{ field: "tag", op: "in", value: "重点, 紧急" }],
      actions: [{ type: "notify", value: "有新的重点任务" }],
    },
  ];
  const result = runRules(rules, baseTask(), { type: "task.created" }, CTX);
  assert.equal(result.fires.length, 2);
  assert.ok(result.task.tags.includes("重点"));
  assert.match(result.task.due, /^\d{4}-\d{2}-\d{2}$/);
  assert.equal(result.notifications.length, 1);
  assert.equal(result.notifications[0].title, "有新的重点任务");
});

test("automation：条件不满足不执行，禁用规则跳过", () => {
  const rules = [{
    id: "r1", name: "低优打标", enabled: true, trigger: { type: "task.created" },
    conditions: [{ field: "priority", op: "=", value: "low" }],
    actions: [{ type: "addTag", value: "低" }],
  }];
  assert.equal(runRules(rules, baseTask(), { type: "task.created" }, CTX).fires.length, 0);
  rules[0].conditions = [];
  rules[0].enabled = false;
  assert.equal(runRules(rules, baseTask(), { type: "task.created" }, CTX).fires.length, 0);
});

test("automation：换列触发要匹配目标列", () => {
  const rule = { id: "r", name: "x", enabled: true, trigger: { type: "task.moved", toColumnId: "c3" }, actions: [{ type: "archive" }] };
  assert.equal(matchTrigger(rule, { type: "task.moved", toColumnId: "c2" }), false);
  assert.equal(matchTrigger(rule, { type: "task.moved", toColumnId: "c3" }), true);
});

test("automation：同一条规则在一次事件里只执行一次", () => {
  const rule = {
    id: "r", name: "加标签", enabled: true, trigger: { type: "task.updated" },
    conditions: [], actions: [{ type: "addTag", value: "x" }],
  };
  const result = runRules([rule], baseTask(), { type: "task.updated" }, CTX);
  assert.equal(result.fires.length, 1);
  assert.equal(result.task.tags.filter((t) => t === "x").length, 1);
  assert.ok(MAX_CHAIN >= 3);
});

test("automation：规则校验覆盖名称、触发、动作与取值", () => {
  assert.equal(validateRule({}).ok, false);
  assert.equal(validateRule({
    name: "x", trigger: { type: "task.created" }, actions: [{ type: "setPriority", value: "high" }],
  }).ok, true);
  const bad = validateRule({
    name: "", trigger: { type: "task.moved" }, conditions: [{ field: "owner", op: "=", value: "a" }], actions: [],
  });
  assert.equal(bad.ok, false);
  assert.ok(bad.errors.length >= 4);
});

test("automation：describeRule 输出可读摘要", () => {
  const text = describeRule({
    name: "x", trigger: { type: "task.created" },
    conditions: [{ field: "priority", op: "=", value: "high" }],
    actions: [{ type: "addTag", value: "重点" }],
  });
  assert.match(text, /任务创建时/);
  assert.match(text, /添加标签/);
});

test("workflow：必填字段挡住流转，补齐后放行", () => {
  const workflow = normalizeWorkflow({ c2: { requireFields: ["assignee", "estimate"] } });
  const blocked = checkTransition({ task: baseTask(), toColumnId: "c2", columns: COLUMNS, workflow });
  assert.equal(blocked.ok, false);
  assert.match(blocked.reason, /负责人/);
  assert.deepEqual(blocked.missing, ["assignee", "estimate"]);

  const task = { ...baseTask(), assignee: "小明", estimate: 3 };
  assert.equal(checkTransition({ task, toColumnId: "c2", columns: COLUMNS, workflow }).ok, true);
});

test("workflow：禁止来源、WIP 硬上限与完成前依赖", () => {
  const workflow = normalizeWorkflow({
    c3: { forbidFrom: ["c1"], maxWip: 1 },
    __global: { blockDoneWithOpenDeps: true },
  });
  const fromTodo = checkTransition({ task: baseTask(), toColumnId: "c3", columns: COLUMNS, workflow });
  assert.match(fromTodo.reason, /不允许从「待办」/);

  const doing = { ...baseTask(), columnId: "c2", blockedBy: ["t2"] };
  const tasks = [doing, { id: "t2", columnId: "c3", completedAt: null }];
  const dep = checkTransition({ task: doing, toColumnId: "c3", columns: COLUMNS, workflow: { __global: { blockDoneWithOpenDeps: true } }, tasks });
  assert.match(dep.reason, /前置任务/);

  const full = checkTransition({
    task: { ...baseTask(), columnId: "c2" }, toColumnId: "c3", columns: COLUMNS,
    workflow: { c3: { maxWip: 1 } }, tasks: [baseTask(), { id: "t9", columnId: "c3" }],
  });
  assert.match(full.reason, /最多容纳/);
});

test("workflow：自定义字段标签可读", () => {
  assert.equal(fieldLabel("field.客户", [{ key: "客户", label: "客户名称" }]), "客户名称");
  assert.equal(fieldLabel("assignee"), "负责人");
});

test("health：检出孤儿列、悬空依赖、环与重复标题", () => {
  const tasks = [
    { id: "a", code: "NB-1", title: "重复", columnId: "gone", blockedBy: ["ghost"], archived: false },
    { id: "b", code: "NB-2", title: "重复", columnId: "c1", blockedBy: ["c"], archived: false },
    { id: "c", code: "NB-3", title: "环", columnId: "c1", blockedBy: ["b"], archived: false },
  ];
  const issues = auditProject(tasks, COLUMNS, CTX.now);
  const codes = issues.map((i) => i.code);
  assert.ok(codes.includes("ORPHAN_COLUMN"));
  assert.ok(codes.includes("DANGLING_DEP"));
  assert.ok(codes.includes("DEP_CYCLE"));
  assert.ok(codes.includes("DUPLICATE_TITLE"));
  const stat = summarize(issues);
  assert.ok(stat.errors >= 3);
  assert.ok(stat.fixable >= 3);
});

test("health：一键修复只动可修项", () => {
  const tasks = [
    { id: "a", code: "NB-1", title: "孤儿", columnId: "gone", blockedBy: ["ghost"], archived: false },
    { id: "b", code: "NB-2", title: "环一", columnId: "c1", blockedBy: ["c"], archived: false },
    { id: "c", code: "NB-3", title: "环二", columnId: "c1", blockedBy: ["b"], archived: false },
  ];
  const issues = auditProject(tasks, COLUMNS, CTX.now);
  const fixed = autoFix(tasks, COLUMNS, issues, CTX.now);
  assert.ok(fixed.fixed >= 2);
  const a = fixed.tasks.find((t) => t.id === "a");
  assert.equal(a.columnId, "c1");
  assert.deepEqual(a.blockedBy, []);
  const left = auditProject(fixed.tasks, COLUMNS, CTX.now).map((i) => i.code);
  assert.ok(!left.includes("ORPHAN_COLUMN"));
  assert.ok(!left.includes("DEP_CYCLE"));
  assert.deepEqual(tasks[0].blockedBy, ["ghost"], "修复不应修改入参");
});

test("worklog：区间汇总按人与任务聚合", () => {
  const from = new Date("2026-12-01T00:00:00").getTime();
  const to = new Date("2026-12-08T00:00:00").getTime();
  const logs = [
    { taskId: "t1", user: "小明", seconds: 3600, at: new Date("2026-12-02T10:00:00").getTime() },
    { taskId: "t1", user: "小明", seconds: 1800, at: new Date("2026-12-03T10:00:00").getTime() },
    { taskId: "t2", user: "小红", seconds: 5400, at: new Date("2026-12-04T10:00:00").getTime() },
    { taskId: "t2", user: "小红", seconds: 9999, at: new Date("2026-11-01T10:00:00").getTime() },
  ];
  const report = sumWork(logs, [{ id: "t1", code: "NB-1", title: "任务一" }, { id: "t2", code: "NB-2", title: "任务二" }], { from, to });
  assert.equal(report.total, 10800);
  assert.equal(report.entries, 3);
  assert.equal(report.users[0].user, "小明");
  assert.equal(report.tasks[0].code, "NB-1");
  assert.equal(report.days.length, 3);
  assert.equal(formatDuration(5400), "1h 30m");
});

test("worklog：周报含工时、成员与每日分布", () => {
  const from = new Date("2026-12-01T00:00:00").getTime();
  const report = sumWork(
    [{ taskId: "t1", user: "小明", seconds: 7200, at: new Date("2026-12-02T10:00:00").getTime() }],
    [{ id: "t1", code: "NB-1", title: "登录页改版" }],
    { from, to: from + 7 * 86400000 }
  );
  const md = formatWeekly(report, { projectName: "官网 2.0 改版", from, to: from + 7 * 86400000, stats: { completed: 3, created: 5, overdue: 1 } });
  assert.match(md, /^# 官网 2.0 改版 · 周报/);
  assert.match(md, /总工时：\*\*2h\*\*/);
  assert.match(md, /小明/);
  assert.match(md, /NB-1/);
  assert.match(md, /新增 \/ 完成 \/ 逾期：5 \/ 3 \/ 1/);
});

test("worklog：本周区间从周一开始，计时器按时间差计算", () => {
  const now = new Date("2026-12-02T10:00:00").getTime();
  const range = weekRange(now);
  assert.equal(new Date(range.from).getDate(), 30);
  assert.equal(activeSeconds({ startedAt: now - 65000 }, now), 65);
  assert.equal(activeSeconds(null, now), 0);
});

test("customfields：定义校验与 key 去重", () => {
  assert.equal(keyFromLabel("客户名称"), "客户名称");
  assert.equal(keyFromLabel("客户 名称"), "客户_名称");
  assert.equal(keyFromLabel("a", ["a"]), "a_2");
  assert.equal(validateDef({ label: "客户", key: "客户", type: "text" }).ok, true);
  assert.equal(validateDef({ label: "客户", key: "客户", type: "select", options: [] }).ok, false);
  assert.equal(validateDef({ label: "客户", key: "dup", type: "text" }, [{ id: "x", key: "dup" }]).ok, false);
});

test("customfields：类型转换、必填与卡片摘要", () => {
  assert.equal(coerceValue({ type: "number" }, "3.5"), 3.5);
  assert.equal(coerceValue({ type: "number" }, "abc"), "");
  assert.equal(coerceValue({ type: "checkbox" }, true), true);
  assert.equal(coerceValue({ type: "date" }, "2026-12-02"), "2026-12-02");
  assert.equal(coerceValue({ type: "date" }, "12/02"), "");
  assert.equal(displayValue({ type: "number", unit: "h" }, 3), "3h");

  const defs = [
    { key: "a", label: "客户", type: "text", required: true },
    { key: "b", label: "预算", type: "number", required: true },
  ];
  assert.deepEqual(missingRequired({ fields: { a: "极光" } }, defs), ["预算"]);
  const chips = cardChips({ fields: { a: "极光", b: 12 } }, defs);
  assert.equal(chips.length, 2);
  assert.equal(chips[1].text, "12");
});

test("notifications：@提及、广播与自我过滤", () => {
  assert.deepEqual(mentionNames("@小明 你看下 @小红"), ["小明", "小红"]);
  const one = mentionNotifications({ text: "@小明 帮忙", author: "admin", task: { id: "t1", code: "NB-1" } });
  assert.equal(one.length, 1);
  assert.equal(one[0].to, "小明");
  const self = mentionNotifications({ text: "@admin 自己", author: "admin", task: { id: "t1" } });
  assert.equal(self.length, 0);
  const all = mentionNotifications({ text: "@所有人 今晚发版", author: "admin", task: { id: "t1" } });
  assert.equal(all.length, 1);
  assert.equal(all[0].to, "");
});

test("notifications：未读计数、全部已读与广播可见性", () => {
  let list = [];
  list = pushNotification(list, { title: "广播", to: "" });
  list = pushNotification(list, { title: "给小明", to: "小明" });
  list = pushNotification(list, { title: "给小红", to: "小红" });
  assert.equal(visibleTo(list, "小明").length, 2);
  assert.equal(unreadCount(list, "小明"), 2);
  const read = markAllRead(list, "小明");
  assert.equal(unreadCount(read, "小明"), 0);
  assert.equal(unreadCount(read, "小红"), 1, "已读状态是通知级而非用户级，广播已读对所有人生效");
});

test("notifications：到期提醒与去重合并", () => {
  const now = new Date("2026-12-02T10:00:00").getTime();
  const tasks = [
    { id: "t1", code: "NB-1", title: "今天到期", due: "2026-12-02", completedAt: null, archived: false },
    { id: "t2", code: "NB-2", title: "明天到期", due: "2026-12-03", completedAt: null, archived: false },
    { id: "t3", code: "NB-3", title: "下周", due: "2026-12-10", completedAt: null, archived: false },
    { id: "t4", code: "NB-4", title: "已完成", due: "2026-12-02", completedAt: 1, archived: false },
  ];
  const reminders = dueReminders(tasks, now);
  assert.equal(reminders.length, 2);
  let list = mergeNotifications([], reminders);
  assert.equal(list.length, 2);
  list = mergeNotifications(list, reminders);
  assert.equal(list.length, 2, "同一天重复启动不重复提醒");
});
