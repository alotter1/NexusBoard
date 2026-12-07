/**
 * MySQL 接入两件纯逻辑的单元测试：
 *   db-sql.js     把快照翻成 SQL（转义、外键顺序、幂等写入）
 *   db-wizard.js  把用户输入猜成连接配置、把错误码翻成人话、查询闸门
 *
 * 这一层的价值在脏输入：任务标题里带引号/反斜杠/换行，用户贴来的连接串格式各异，
 * 只要这里不崩，界面那层就只是搬运。
 */
import test from "node:test";
import assert from "node:assert/strict";

import {
  SCHEMA_VERSION, DEFAULT_DATABASE, isValidIdentifier, quoteIdent, sqlString, sqlValue,
  fmtDateTime, tableCatalog, buildSchemaStatements, buildSeedStatements, buildBootstrapStatements,
} from "../../js/lib/db-sql.js";
import {
  DEFAULT_DB_CONFIG, DB_PRESETS, sanitizeDbConfig, validateDbConfig, parseConnectionText,
  maskDbConfig, connectionLabel, explainDbError, stripComments, guardQuery, withLimit,
  QUERY_PRESETS, WIZARD_STEPS, wizardProgress,
} from "../../js/lib/db-wizard.js";

/* ---------- 标识符与字面量 ---------- */

test("isValidIdentifier：只认 ASCII 字母数字下划线，且不以数字开头", () => {
  for (const ok of ["nexusboard", "nb_task", "_tmp", "a1"]) assert.equal(isValidIdentifier(ok), true);
  for (const bad of ["", "1abc", "任务库", "a-b", "a b", "a`b", "a;drop", null, 12]) {
    assert.equal(isValidIdentifier(bad), false, `应拒绝 ${bad}`);
  }
});

test("quoteIdent：合法名加反引号，非法名抛错（不拼进 SQL）", () => {
  assert.equal(quoteIdent("nb_task"), "`nb_task`");
  assert.throws(() => quoteIdent("nb_task; DROP TABLE x"), /标识符不合法/);
});

test("sqlString：单引号、反斜杠、换行都被转义，中文与 emoji 原样保留", () => {
  assert.equal(sqlString("it's"), "'it''s'");
  assert.equal(sqlString("a\\b"), "'a\\\\b'");
  assert.equal(sqlString("l1\nl2"), "'l1\\nl2'");
  assert.equal(sqlString("设计 🎨"), "'设计 🎨'");
});

test("sqlValue：空值 NULL、布尔 1/0、NaN 兜底 NULL", () => {
  assert.equal(sqlValue(null), "NULL");
  assert.equal(sqlValue(undefined), "NULL");
  assert.equal(sqlValue(Number.NaN), "NULL");
  assert.equal(sqlValue(true), "1");
  assert.equal(sqlValue(false), "0");
  assert.equal(sqlValue(0), "0");
  assert.equal(sqlValue(""), "''");
});

test("fmtDateTime：按本地时区格式化，非法值给 null 而不是 1970", () => {
  const ts = new Date(2026, 5, 15, 9, 5, 3).getTime();
  assert.equal(fmtDateTime(ts), "2026-06-15 09:05:03");
  assert.equal(fmtDateTime(0), null);
  assert.equal(fmtDateTime("x"), null);
});

/* ---------- 表结构与建库计划 ---------- */

const SNAPSHOT = {
  projects: [{ id: "p1", name: "官网 2.0", color: "#4f6ef7", createdAt: 1 }],
  columns: [
    { id: "c1", projectId: "p1", name: "待办", order: 0, wip: 0 },
    { id: "c2", projectId: "p1", name: "已完成", order: 1, wip: 0 },
  ],
  tasks: [
    {
      id: "t1", code: "NB-1", projectId: "p1", columnId: "c1", title: "O'Brien 的方案",
      desc: "带\\反斜杠\n换行", priority: "high", assignee: "阿花", due: "2026-06-30",
      estimate: 8, createdAt: 2, completedAt: null, tags: ["设计", "it's"],
      blockedBy: [], subtasks: [{ text: "a", done: true }, { text: "b", done: false }],
      activity: [{ at: 3, author: "系统", text: "任务创建" }],
    },
    {
      id: "t2", code: "NB-2", projectId: "p1", columnId: "c2", title: "上线",
      priority: "medium", estimate: 3, createdAt: 4, completedAt: 5, tags: [], blockedBy: ["t1"],
    },
  ],
  worklogs: [{ id: "w1", taskId: "t1", seconds: 3600, note: "评审", at: 6, user: "阿花" }],
};

test("tableCatalog：8 张表 + 1 个视图，每个字段都是三元组", () => {
  const cat = tableCatalog();
  assert.equal(cat.length, 9);
  assert.equal(cat.filter((t) => t.name === "nb_v_task_overview").length, 1);
  for (const t of cat) {
    assert.ok(t.columns.length > 0, `${t.name} 没有字段`);
    for (const col of t.columns) assert.equal(col.length, 3);
  }
});

test("buildSchemaStatements：建库 → USE → 8 张表 → 视图", () => {
  const list = buildSchemaStatements("nexusboard");
  assert.match(list[0].sql, /^CREATE DATABASE IF NOT EXISTS `nexusboard`/);
  assert.equal(list[1].sql, "USE `nexusboard`");
  const tables = list.filter((s) => s.group === "table");
  assert.equal(tables.length, 8);
  assert.equal(list.at(-1).group, "view");
  assert.match(list.at(-1).sql, /CREATE OR REPLACE VIEW `nb_v_task_overview`/);
});

test("buildSchemaStatements：表全部带 utf8mb4 与外键，避免中文乱码与孤儿行", () => {
  const list = buildSchemaStatements("nexusboard");
  for (const s of list.filter((x) => x.group === "table")) {
    assert.match(s.sql, /ENGINE=InnoDB DEFAULT CHARSET=utf8mb4/);
  }
  const task = list.find((s) => s.label.includes("nb_task"));
  assert.ok(task);
  assert.match(task.sql, /FOREIGN KEY \(`project_id`\) REFERENCES `nb_project`/);
  assert.match(task.sql, /KEY `idx_task_completed`/);
});

test("buildSeedStatements：先项目后任务，外键顺序不能反", () => {
  const list = buildSeedStatements(SNAPSHOT, { database: "nexusboard" });
  const text = list.map((s) => s.sql).join("\n");
  const atProject = text.indexOf("INSERT INTO `nb_project`");
  const atColumn = text.indexOf("INSERT INTO `nb_column`");
  const atTask = text.indexOf("INSERT INTO `nb_task`");
  assert.ok(atProject >= 0 && atColumn > atProject && atTask > atColumn);
});

test("buildSeedStatements：重复执行不翻倍（ON DUPLICATE KEY UPDATE）", () => {
  const text = buildSeedStatements(SNAPSHOT).map((s) => s.sql).join("\n");
  assert.match(text, /INSERT INTO `nb_project`[\s\S]*ON DUPLICATE KEY UPDATE `name` = VALUES\(`name`\)/);
  assert.match(text, /INSERT INTO `nb_task`[\s\S]*ON DUPLICATE KEY UPDATE/);
});

test("buildSeedStatements：标题里的引号与反斜杠被转义，语句不会断", () => {
  const text = buildSeedStatements(SNAPSHOT).map((s) => s.sql).join("\n");
  assert.ok(text.includes("'O''Brien 的方案'"));
  assert.ok(text.includes("'带\\\\反斜杠\\n换行'"));
  // 没有未转义的单引号把值提前截断
  assert.ok(!text.includes("'O'Brien"));
});

test("buildSeedStatements：标签先清后写，删掉的标签不会永远留在库里", () => {
  const list = buildSeedStatements(SNAPSHOT);
  const del = list.find((s) => s.sql.startsWith("DELETE FROM `nb_task_tag`"));
  const ins = list.find((s) => s.sql.startsWith("INSERT IGNORE INTO `nb_task_tag`"));
  assert.ok(del && del.sql.includes("'t1'"));
  assert.ok(ins && ins.sql.includes("'设计'"));
});

test("buildSeedStatements：子任务折算成 progress，工时与动态带上任务 id", () => {
  const text = buildSeedStatements(SNAPSHOT).map((s) => s.sql).join("\n");
  assert.ok(text.includes("50"));            // 2 个子任务完成 1 个
  assert.ok(text.includes("INSERT INTO `nb_worklog`"));
  assert.ok(text.includes("'t1_a0'"));
});

test("buildSeedStatements：空快照只留一条同步信息，不会拼出空 INSERT", () => {
  for (const empty of [{}, null]) {
    const list = buildSeedStatements(empty);
    assert.equal(list.length, 1);
    assert.equal(list[0].group, "meta");
    assert.ok(!list[0].sql.includes("INSERT INTO `nb_task`"));
  }
});

test("buildBootstrapStatements：只建库不建表时停在 CREATE DATABASE + USE", () => {
  const plan = buildBootstrapStatements({ database: "shop", createTables: false });
  assert.equal(plan.statements.length, 2);
  assert.equal(plan.summary.tables, 0);
});

test("buildBootstrapStatements：带数据时报出表数与任务数，预览可读", () => {
  const plan = buildBootstrapStatements({ database: "nexusboard", seed: SNAPSHOT });
  assert.equal(plan.database, "nexusboard");
  assert.equal(plan.summary.tables, 9);
  assert.equal(plan.summary.tasks, 2);
  assert.ok(plan.statements.length > 10);
  assert.ok(plan.preview.endsWith(";"));
  assert.ok(plan.preview.includes("CREATE DATABASE"));
  assert.ok(!plan.preview.includes("undefined"));
  assert.equal(plan.summary.groups.includes("seed"), true);
});

test("buildBootstrapStatements：非法库名直接拒绝，不生成半截 SQL", () => {
  assert.throws(() => buildBootstrapStatements({ database: "bad-name" }), /数据库名不合法/);
  assert.throws(() => buildBootstrapStatements({ database: "1abc" }), /数据库名不合法/);
});

/* ---------- 连接配置 ---------- */

test("sanitizeDbConfig：去空格、端口夹取、库名缺省", () => {
  const cfg = sanitizeDbConfig({ host: " 127.0.0.1 ", port: "3307", user: " root ", password: "p", database: "" });
  assert.deepEqual(cfg, { host: "127.0.0.1", port: 3307, user: "root", password: "p", database: DEFAULT_DATABASE, tls: false });
  assert.equal(sanitizeDbConfig({ port: 99999 }).port, 65535);
  assert.equal(sanitizeDbConfig({ port: "abc" }).port, 3306);
  assert.equal(sanitizeDbConfig(null).host, "");
  assert.equal(sanitizeDbConfig({ tls: "true" }).tls, true);
  assert.equal(sanitizeDbConfig({ tls: "yes" }).tls, false);
});

test("validateDbConfig：空配置报三处，且每条都说怎么办", () => {
  const issues = validateDbConfig({ host: "", user: "", database: "1x" });
  const fields = issues.map((i) => i.field);
  assert.ok(fields.includes("host"));
  assert.ok(fields.includes("user"));
  assert.ok(fields.includes("database"));
  for (const i of issues) assert.ok(i.message.length > 6);
});

test("validateDbConfig：合法配置零问题", () => {
  assert.deepEqual(validateDbConfig(DEFAULT_DB_CONFIG), []);
});

test("validateDbConfig：http 前缀与空格都要被指出来", () => {
  assert.ok(validateDbConfig({ host: "http://db.local", user: "root" }).some((i) => i.field === "host"));
  assert.ok(validateDbConfig({ host: "127.0.0.1 3306", user: "root" }).some((i) => i.field === "host"));
});

test("parseConnectionText：mysql:// 连接串", () => {
  const r = parseConnectionText("mysql://root:p%40ss@10.0.0.8:3307/shop");
  assert.equal(r.source, "uri");
  assert.deepEqual(r.config, { host: "10.0.0.8", port: 3307, user: "root", password: "p@ss", database: "shop" });
});

test("parseConnectionText：jdbc: 前缀也能认", () => {
  const r = parseConnectionText("jdbc:mysql://127.0.0.1:3306/nexusboard");
  assert.equal(r.config.host, "127.0.0.1");
  assert.equal(r.config.database, "nexusboard");
});

test("parseConnectionText：命令行参数（含 -p 贴密码、末尾库名）", () => {
  const r = parseConnectionText("mysql -h 10.0.0.5 -P 3308 -u dev -pS3cret nexusboard");
  assert.equal(r.source, "cli");
  assert.equal(r.config.host, "10.0.0.5");
  assert.equal(r.config.port, 3308);
  assert.equal(r.config.user, "dev");
  assert.equal(r.config.password, "S3cret");
  assert.equal(r.config.database, "nexusboard");
});

test("parseConnectionText：-p 单独出现时不当密码（那是交互式提示）", () => {
  const r = parseConnectionText("mysql -u root -p");
  assert.equal(r.config.password, undefined);
  assert.equal(r.config.host, "127.0.0.1");
});

test("parseConnectionText：key=value 形式（面板/客户端里常见）", () => {
  const r = parseConnectionText("host=127.0.0.1;port=3306;user=root;password=abc;database=nb");
  assert.equal(r.source, "kv");
  assert.equal(r.config.password, "abc");
  assert.equal(r.config.database, "nb");
});

test("parseConnectionText：乱输入返回 null，界面保持原样", () => {
  for (const bad of ["", "   ", "hello world", "mysql://", "host="]) {
    assert.equal(parseConnectionText(bad), null, `应忽略 ${bad}`);
  }
});

test("maskDbConfig：界面上永远看不到明文密码", () => {
  const masked = maskDbConfig({ ...DEFAULT_DB_CONFIG, password: "Nexus@2026" });
  assert.ok(!masked.password.includes("Nexus"));
  assert.equal(masked.password.length, 8);
  assert.equal(maskDbConfig({ ...DEFAULT_DB_CONFIG, password: "" }).password, "");
});

test("connectionLabel：一行说清连的是哪儿（不含密码）", () => {
  assert.equal(connectionLabel({ ...DEFAULT_DB_CONFIG, user: "root", password: "x" }), "root@127.0.0.1:3306/nexusboard");
});

/* ---------- 错误翻译 ---------- */

test("explainDbError：1045 说清「账号或密码不对」并给出下一步", () => {
  const r = explainDbError({ errno: 1045, code: "ER_ACCESS_DENIED_ERROR", message: "Access denied" });
  assert.equal(r.known, true);
  assert.ok(r.title.includes("密码"));
  assert.ok(r.hint.includes("root"));
});

test("explainDbError：连不上服务时提示去检查服务与端口", () => {
  const r = explainDbError({ code: "ECONNREFUSED", message: "connect ECONNREFUSED" });
  assert.ok(r.title.includes("连不上"));
  assert.ok(r.hint.includes("3306"));
});

test("explainDbError：认不出的错误不吞信息，原样带出", () => {
  const r = explainDbError({ code: "ER_UNKNOWN", message: "Something odd" });
  assert.equal(r.known, false);
  assert.equal(r.hint, "Something odd");
  assert.equal(r.code, "ER_UNKNOWN");
});

test("explainDbError：空错误也有兜底文案", () => {
  const r = explainDbError(null);
  assert.equal(r.known, false);
  assert.ok(r.hint.length > 0);
});

/* ---------- 查询闸门 ---------- */

test("guardQuery：只读语句放行，并标出 readOnly", () => {
  const r = guardQuery("SELECT * FROM nb_task");
  assert.equal(r.ok, true);
  assert.equal(r.readOnly, true);
  assert.equal(r.sql, "SELECT * FROM nb_task");
});

test("guardQuery：删改默认被拦，理由说清楚要勾哪个开关", () => {
  for (const sql of ["DELETE FROM nb_task", "UPDATE nb_task SET title='x'", "DROP TABLE nb_task"]) {
    const r = guardQuery(sql);
    assert.equal(r.ok, false);
    assert.ok(r.reason.includes("允许写操作"));
  }
  assert.equal(guardQuery("DELETE FROM nb_task", { allowWrite: true }).ok, true);
});

test("guardQuery：多条语句被拦（没有事务回滚，失败一条说不清）", () => {
  const r = guardQuery("SELECT 1; SELECT 2");
  assert.equal(r.ok, false);
  assert.ok(r.reason.includes("一条"));
  // 末尾一个分号是正常写法
  assert.equal(guardQuery("SELECT 1;").ok, true);
});

test("guardQuery：空语句与注释包裹的语句", () => {
  assert.equal(guardQuery("   ").ok, false);
  assert.equal(guardQuery("-- 只看逾期\nSELECT 1").sql, "SELECT 1");
  assert.equal(guardQuery("/* 说明 */ SHOW TABLES").readOnly, true);
  assert.equal(stripComments("select 1 -- 尾注").trim(), "select 1");
});

test("withLimit：没有 LIMIT 的查询补上限，已有的不动", () => {
  assert.match(withLimit("SELECT * FROM nb_task"), /LIMIT 200$/);
  assert.match(withLimit("SELECT * FROM nb_task", 50), /LIMIT 50$/);
  assert.equal(withLimit("SELECT * FROM nb_task LIMIT 5"), "SELECT * FROM nb_task LIMIT 5");
  assert.equal(withLimit("SHOW TABLES"), "SHOW TABLES");
  assert.match(withLimit("SELECT 1;", 10), /LIMIT 10$/);
});

test("查询示例：都是只读语句，且能过闸门", () => {
  assert.ok(QUERY_PRESETS.length >= 4);
  for (const p of QUERY_PRESETS) {
    const g = guardQuery(p.sql);
    assert.equal(g.ok, true, `${p.label} 没通过闸门：${g.reason}`);
    assert.equal(g.readOnly, true);
  }
});

/* ---------- 向导步骤 ---------- */

test("wizardProgress：没连上时停在第 1 步，全部完成时高亮最后一步", () => {
  assert.deepEqual(wizardProgress({}), { done: [false, false, false], current: 0, completed: 0 });
  assert.equal(wizardProgress({ connected: true }).current, 1);
  assert.equal(wizardProgress({ connected: true, bootstrapped: true }).current, 2);
  const all = wizardProgress({ connected: true, bootstrapped: true, queried: true });
  assert.equal(all.completed, 3);
  assert.equal(all.current, WIZARD_STEPS.length - 1);
});

test("预设：至少覆盖本机 / 容器 / 远程三种，本机默认填好地址", () => {
  assert.ok(DB_PRESETS.length >= 3);
  const local = DB_PRESETS.find((p) => p.id === "local");
  assert.equal(local.config.host, "127.0.0.1");
  assert.equal(local.config.port, 3306);
  for (const p of DB_PRESETS) assert.ok(p.hint.length > 4);
});

test("SCHEMA_VERSION 是个正整数：库里靠它判断要不要迁移", () => {
  assert.equal(Number.isInteger(SCHEMA_VERSION), true);
  assert.ok(SCHEMA_VERSION >= 1);
});
