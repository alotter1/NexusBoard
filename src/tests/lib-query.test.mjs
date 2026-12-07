import test from "node:test";
import assert from "node:assert/strict";
import { tokenize, QueryError } from "../../js/lib/query/lexer.js";
import { parseQuery, stringify } from "../../js/lib/query/parser.js";
import { compileQuery, formatQueryError, testCondition, resolveDateWord } from "../../js/lib/query/evaluator.js";

const COLUMNS = [
  { id: "c1", name: "待办" },
  { id: "c2", name: "进行中" },
  { id: "c3", name: "已完成" },
];

const TASKS = [
  {
    id: "t1", code: "NB-1", title: "登录页改版", desc: "修复登录闪退", priority: "high",
    assignee: "小明", tags: ["前端", "紧急"], due: "2026-12-01", estimate: 5,
    columnId: "c2", subtasks: [{ done: true, text: "a" }, { done: false, text: "b" }],
    blockedBy: [], fields: { 客户: "极光" }, archived: false, completedAt: null,
  },
  {
    id: "t2", code: "NB-2", title: "数据导出", desc: "", priority: "low",
    assignee: "", tags: ["后端"], due: "", estimate: 0,
    columnId: "c1", subtasks: [], blockedBy: [], fields: {}, archived: false, completedAt: null,
  },
  {
    id: "t3", code: "NB-3", title: "上线复盘", priority: "medium",
    assignee: "小红", tags: [], due: "2026-11-20", estimate: 2,
    columnId: "c3", subtasks: [], blockedBy: [], fields: {}, archived: false, completedAt: 1700000000000,
  },
];

const ctx = { columns: COLUMNS, me: "小明", now: new Date("2026-12-02T10:00:00").getTime(), customFields: [{ key: "客户", label: "客户", type: "text" }] };

const run = (text) => {
  const plan = compileQuery(text, ctx);
  assert.equal(plan.error, null, plan.error && formatQueryError(plan.error));
  return TASKS.filter((task) => plan.test(task)).map((t) => t.code);
};

test("lexer：切出运算符、字符串与位置", () => {
  const tokens = tokenize(`priority = "high" AND tag in (bug, 紧急)`);
  assert.equal(tokens[0].type, "IDENT");
  assert.equal(tokens[0].position, 1);
  assert.equal(tokens[1].value, "=");
  assert.equal(tokens[2].type, "STRING");
  assert.equal(tokens[3].type, "AND");
  assert.equal(tokens[5].type, "IN");
  assert.equal(tokens.at(-1).type, "EOF");
});

test("lexer：不合法字符要带位置", () => {
  assert.throws(() => tokenize("priority = $"), (err) => {
    assert.ok(err instanceof QueryError);
    assert.equal(err.position, 12);
    assert.match(err.message, /无法识别的字符/);
    return true;
  });
});

test("lexer：引号未闭合", () => {
  assert.throws(() => tokenize(`title = "abc`), /引号没有闭合/);
});

test("parser：AND 优先于 OR，括号改变结合", () => {
  assert.equal(
    stringify(parseQuery("priority = high OR priority = low AND done = false")),
    "(priority = high OR (priority = low AND done = false))"
  );
  assert.equal(
    stringify(parseQuery("(priority = high OR priority = low) AND done = false")),
    "((priority = high OR priority = low) AND done = false)"
  );
});

test("parser：NOT 与 IN 列表", () => {
  assert.equal(stringify(parseQuery("NOT tag in (bug, 紧急)")), "NOT tag in (bug, 紧急)");
  assert.equal(stringify(parseQuery("tag not in (bug)")), "tag not in (bug)");
});

test("parser：未知字段与缺运算符给出可读错误", () => {
  assert.throws(() => parseQuery("owner = 小明"), /未知字段「owner」/);
  assert.throws(() => parseQuery("priority high"), /缺少运算符/);
  assert.throws(() => parseQuery("tag in (bug"), /缺少「\)」/);
  assert.throws(() => parseQuery("priority = "), /条件不完整/);
});

test("evaluator：优先级与逻辑组合", () => {
  assert.deepEqual(run("priority = high"), ["NB-1"]);
  assert.deepEqual(run("priority = high OR priority = low"), ["NB-1", "NB-2"]);
  assert.deepEqual(run("priority = high AND done = false"), ["NB-1"]);
  assert.deepEqual(run("NOT priority = high"), ["NB-2", "NB-3"]);
});

test("evaluator：标签、负责人与模糊匹配", () => {
  assert.deepEqual(run("tag = 紧急"), ["NB-1"]);
  assert.deepEqual(run("tag in (前端, 后端)"), ["NB-1", "NB-2"]);
  assert.deepEqual(run("assignee = 我"), ["NB-1"]);
  assert.deepEqual(run("title ~ 导出"), ["NB-2"]);
  assert.deepEqual(run("desc ~ 闪退"), ["NB-1"]);
});

test("evaluator：日期与数值比较", () => {
  assert.deepEqual(run("due < today"), ["NB-1", "NB-3"]);
  assert.deepEqual(run('due > "2026-11-30"'), ["NB-1"]);
  assert.deepEqual(run("estimate > 2"), ["NB-1"]);
  assert.deepEqual(run("subtasks = 50"), ["NB-1"]);
});

test("evaluator：状态与完成列推导", () => {
  assert.deepEqual(run("status = done"), ["NB-3"]);
  assert.deepEqual(run("status = doing"), ["NB-1"]);
  assert.deepEqual(run("status = todo"), ["NB-2"]);
  assert.deepEqual(run("column = 已完成"), ["NB-3"]);
});

test("evaluator：自定义字段用 field.<key>", () => {
  assert.deepEqual(run("field.客户 = 极光"), ["NB-1"]);
  assert.deepEqual(run("field.客户 != 极光"), ["NB-2", "NB-3"]);
});

test("compileQuery：普通文本走子串检索，不误判成 DSL", () => {
  const plan = compileQuery("登录", ctx);
  assert.equal(plan.mode, "plain");
  assert.deepEqual(TASKS.filter(plan.test).map((t) => t.code), ["NB-1"]);
});

test("compileQuery：空查询放行全部", () => {
  const plan = compileQuery("   ", ctx);
  assert.equal(plan.mode, "all");
  assert.equal(TASKS.filter(plan.test).length, 3);
});

test("compileQuery：语法错误保留位置并回退普通检索", () => {
  const plan = compileQuery("priority =", ctx);
  assert.equal(plan.mode, "error");
  assert.equal(plan.error.position, 11);
  assert.match(formatQueryError(plan.error), /^第 11 个字符：/);
  assert.equal(typeof plan.test, "function");
});

test("resolveDateWord：本周从周一开始", () => {
  const now = new Date("2026-12-02T10:00:00").getTime(); // 周三
  const monday = new Date("2026-11-30T00:00:00").getTime();
  assert.equal(resolveDateWord("thisweek", now), monday);
  assert.equal(resolveDateWord("nextweek", now), monday + 7 * 86400000);
  assert.ok(Number.isNaN(resolveDateWord("someday", now)));
});

test("testCondition：自动化规则可直接复用 AST 求值", () => {
  const ast = parseQuery("priority = high AND tag = 紧急");
  assert.equal(testCondition(ast, TASKS[0], ctx), true);
  assert.equal(testCondition(ast, TASKS[1], ctx), false);
});

/* 边界：递归下降解析器没有天然深度上限。这么写不是为了「多测两条」，
   是因为 `((((((…))))))` 在真机上会打成 RangeError，报错文案对用户毫无意义。
   护栏放在 compileQuery 入口，注释里写了为什么。 */
test("compileQuery：括号嵌套过深时给出可读错误，而不是栈溢出", () => {
  const deep = "(".repeat(40) + "priority = high" + ")".repeat(40);
  const r = compileQuery(deep);
  assert.equal(r.mode, "error");
  assert.match(r.error.message, /嵌套过深/);
  assert.equal(typeof r.test, "function", "出错时仍要返回可用的 test，界面不能因此崩掉");
});

test("compileQuery：超长查询被拦下并说明上限", () => {
  const long = `priority = high and ${"title ~ x and ".repeat(200)}done = false`;
  const r = compileQuery(long);
  assert.equal(r.mode, "error");
  assert.match(r.error.message, /查询过长/);
});

test("compileQuery：正常深度不受护栏影响", () => {
  const ok = "priority = high and (status = doing or status = review)";
  const r = compileQuery(ok);
  assert.equal(r.mode, "dsl");
  assert.equal(r.error, null);
});
