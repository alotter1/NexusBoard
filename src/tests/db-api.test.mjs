/**
 * 数据库接口的集成测试
 *
 * 真的起一个 http 服务 + 一个假 MySQL，走完整的 HTTP → 协议 → 结果回传。
 * 重点验三件事：
 *   1. 跨站请求必须被挡（否则任何网页都能拿本机凭据连库）；
 *   2. 建表 SQL 由服务端自己生成，客户端传什么都覆盖不了；
 *   3. 出错时返回的是「能照做的提示」，不是一句 SQL 报错。
 */
import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";

import { handleDbApi } from "../../scripts/lib/db-api.mjs";
import { startMockMysql } from "./mock-mysql.mjs";

const CONFIG = { host: "127.0.0.1", user: "root", password: "Nexus@2026", database: "nexusboard" };

async function startApi() {
  const server = http.createServer((req, res) => {
    const url = new URL(req.url, "http://127.0.0.1");
    handleDbApi(req, res, url).then((handled) => {
      if (!handled) res.writeHead(404).end("not handled");
    }).catch((err) => {
      res.writeHead(500).end(String(err));
    });
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  return {
    port: server.address().port,
    close: () => new Promise((r) => server.close(r)),
  };
}

/** 用 node:http 而不是 fetch：fetch 不允许改 Origin，而这正是要测的东西 */
function post(port, route, body, { headers = {}, raw = null } = {}) {
  return new Promise((resolve, reject) => {
    const payload = raw !== null ? raw : JSON.stringify(body ?? {});
    const req = http.request({
      host: "127.0.0.1",
      port,
      path: `/__nexusboard/db/${route}`,
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Content-Length": Buffer.byteLength(payload),
        ...headers,
      },
    }, (res) => {
      const chunks = [];
      res.on("data", (c) => chunks.push(c));
      res.on("end", () => {
        const text = Buffer.concat(chunks).toString("utf8");
        let json = null;
        try {
          json = JSON.parse(text);
        } catch {
          json = { raw: text };
        }
        resolve({ status: res.statusCode, body: json });
      });
    });
    req.on("error", reject);
    req.end(payload);
  });
}

async function setup(mockOptions) {
  const mock = await startMockMysql(mockOptions);
  const api = await startApi();
  return {
    mock,
    api,
    config: { ...CONFIG, port: mock.port },
    close: async () => {
      await api.close();
      await mock.close();
    },
  };
}

/* ---------- 边界 ---------- */

test("跨站请求被拒：Origin 不是本机就 403", async () => {
  const ctx = await setup();
  try {
    const res = await post(ctx.api.port, "test", { config: ctx.config }, { headers: { Origin: "http://evil.example" } });
    assert.equal(res.status, 403);
    assert.equal(res.body.error.code, "ECROSSORIGIN");
    assert.equal(ctx.mock.queries.length, 0, "被拒的请求不该真的去连库");
  } finally {
    await ctx.close();
  }
});

test("同源请求放行：Origin 与 Host 一致", async () => {
  const ctx = await setup();
  try {
    const res = await post(ctx.api.port, "test", { config: ctx.config }, {
      headers: { Origin: `http://127.0.0.1:${ctx.api.port}` },
    });
    assert.equal(res.body.ok, true);
  } finally {
    await ctx.close();
  }
});

test("非 POST 与未知路由都明确拒绝", async () => {
  const ctx = await setup();
  try {
    const get = await new Promise((resolve) => {
      http.get(`http://127.0.0.1:${ctx.api.port}/__nexusboard/db/test`, (res) => {
        res.resume();
        res.on("end", () => resolve(res.statusCode));
      });
    });
    assert.equal(get, 405);
    const res = await post(ctx.api.port, "drop-everything", {});
    assert.equal(res.status, 404);
  } finally {
    await ctx.close();
  }
});

test("非法 JSON 与超大请求体分别给 400 / 413", async () => {
  const ctx = await setup();
  try {
    const bad = await post(ctx.api.port, "test", null, { raw: "{not json" });
    assert.equal(bad.status, 400);
    assert.equal(bad.body.error.code, "EJSON");
    const big = await post(ctx.api.port, "test", null, { raw: JSON.stringify({ pad: "x".repeat(600 * 1024) }) });
    assert.equal(big.status, 413);
  } finally {
    await ctx.close();
  }
});

/* ---------- 试连 ---------- */

test("试连成功：报出服务端版本，并说明目标库还不在", async () => {
  const ctx = await setup();
  try {
    const res = await post(ctx.api.port, "test", { config: { ...ctx.config, database: "not_yet" } });
    assert.equal(res.body.ok, true);
    assert.equal(res.body.data.serverVersion, "8.0.36-mock");
    assert.equal(res.body.data.databaseExists, false);
    assert.ok(res.body.data.databases.includes("nexusboard"));
    assert.equal(res.body.data.connection, "root@127.0.0.1:" + ctx.mock.port + "/not_yet");
  } finally {
    await ctx.close();
  }
});

test("配置不全：不发连接，直接说清要补哪个字段", async () => {
  const ctx = await setup();
  try {
    const res = await post(ctx.api.port, "test", { config: { host: "", user: "" } });
    assert.equal(res.body.ok, false);
    assert.match(res.body.error.hint, /地址/);
    assert.equal(ctx.mock.queries.length, 0);
  } finally {
    await ctx.close();
  }
});

test("服务没起：把 ECONNREFUSED 翻成「确认 MySQL 已启动」", async () => {
  const ctx = await setup();
  try {
    const res = await post(ctx.api.port, "test", { config: { ...ctx.config, port: 1 } });
    assert.equal(res.body.ok, false);
    assert.ok(res.body.error.title.includes("连不上"));
    assert.ok(res.body.error.hint.includes("3306"));
  } finally {
    await ctx.close();
  }
});

test("密码错：错误里不带明文密码", async () => {
  const ctx = await setup();
  try {
    const res = await post(ctx.api.port, "test", { config: { ...ctx.config, password: "TopSecret123" } });
    assert.equal(res.body.ok, false);
    assert.ok(!JSON.stringify(res.body).includes("TopSecret123"));
  } finally {
    await ctx.close();
  }
});

/* ---------- 建库建表 ---------- */

const SNAPSHOT = {
  projects: [{ id: "p1", name: "官网 2.0", color: "#4f6ef7", createdAt: 1 }],
  columns: [{ id: "c1", projectId: "p1", name: "待办", order: 0, wip: 0 }],
  tasks: [
    { id: "t1", code: "NB-1", projectId: "p1", columnId: "c1", title: "首页改版", priority: "high", estimate: 8, createdAt: 2, tags: ["设计"], blockedBy: [] },
    { id: "t2", code: "NB-2", projectId: "p1", columnId: "c1", title: "导航优化", priority: "low", estimate: 3, createdAt: 3, tags: [], blockedBy: [] },
  ],
};

test("一键建库建表：真的按顺序发出 DDL，并把数据写进去", async () => {
  const ctx = await setup();
  try {
    const res = await post(ctx.api.port, "bootstrap", {
      config: ctx.config, database: "nexusboard", createDatabase: true, seed: SNAPSHOT,
    });
    assert.equal(res.body.ok, true, JSON.stringify(res.body.error || {}));
    assert.equal(res.body.data.summary.tables, 9);
    assert.equal(res.body.data.summary.tasks, 2);
    assert.ok(res.body.data.steps.every((s) => s.ok));

    const sql = ctx.mock.queries.join("\n");
    assert.match(sql, /CREATE DATABASE IF NOT EXISTS `nexusboard`/);
    assert.match(sql, /CREATE TABLE IF NOT EXISTS `nb_task`/);
    assert.match(sql, /INSERT INTO `nb_project`/);
    assert.match(sql, /INSERT INTO `nb_task`/);
    assert.match(sql, /CREATE OR REPLACE VIEW `nb_v_task_overview`/);
    // 表清单回读：假服务端返回了 nb_ 表
    assert.ok(res.body.data.tables.some((t) => t.name === "nb_task"));
  } finally {
    await ctx.close();
  }
});

test("一键建表但库已存在：不发 CREATE DATABASE", async () => {
  const ctx = await setup();
  try {
    const res = await post(ctx.api.port, "bootstrap", {
      config: ctx.config, database: "nexusboard", createDatabase: false, seed: null,
    });
    assert.equal(res.body.ok, true);
    assert.ok(!ctx.mock.queries.join("\n").includes("CREATE DATABASE"));
    assert.match(ctx.mock.queries.join("\n"), /USE `nexusboard`/);
  } finally {
    await ctx.close();
  }
});

test("客户端的 SQL 不被采信：只认 database 与开关，语句自己生成", async () => {
  const ctx = await setup();
  try {
    await post(ctx.api.port, "bootstrap", {
      config: ctx.config,
      database: "nexusboard",
      statements: [{ sql: "DROP TABLE nb_task" }],
      sql: "DROP DATABASE nexusboard",
    });
    const sql = ctx.mock.queries.join("\n");
    assert.ok(!/DROP/i.test(sql), "不该执行任何 DROP");
    assert.match(sql, /CREATE TABLE IF NOT EXISTS/);
  } finally {
    await ctx.close();
  }
});

test("建表中途失败：停在第一个失败步骤，返回已执行的步骤与提示", async () => {
  const ctx = await setup({
    handleQuery: (sql) => {
      if (sql.includes("CREATE TABLE IF NOT EXISTS `nb_task`")) {
        return { error: { errno: 1044, message: "Access denied for database 'nexusboard'", sqlState: "42000" } };
      }
      return /\bINSERT\b/i.test(sql) ? { affectedRows: 1 } : {};
    },
  });
  try {
    const res = await post(ctx.api.port, "bootstrap", { config: ctx.config, database: "nexusboard", seed: SNAPSHOT });
    assert.equal(res.body.ok, false);
    assert.equal(res.body.error.code, "ER_DBACCESS_DENIED_ERROR");
    const steps = res.body.data.steps;
    assert.equal(steps.at(-1).ok, false);
    assert.ok(steps.at(-1).label.includes("nb_task"));
    // 失败后不再往下建表，也不写数据
    assert.ok(!ctx.mock.queries.join("\n").includes("INSERT INTO `nb_project`"));
  } finally {
    await ctx.close();
  }
});

test("非法库名：连库之前就拒绝", async () => {
  const ctx = await setup();
  try {
    const res = await post(ctx.api.port, "bootstrap", { config: ctx.config, database: "bad-name" });
    assert.equal(res.body.ok, false);
    assert.match(res.body.error.hint, /库名/);
    assert.equal(ctx.mock.queries.length, 0);
  } finally {
    await ctx.close();
  }
});

/* ---------- 查询 ---------- */

test("查询：返回列名与行，自动补 LIMIT", async () => {
  const ctx = await setup();
  try {
    const res = await post(ctx.api.port, "query", {
      config: ctx.config, sql: "SELECT code, title, is_overdue FROM nb_v_task_overview",
    });
    assert.equal(res.body.ok, true);
    assert.deepEqual(res.body.data.columns.map((c) => c.name), ["code", "title", "is_overdue"]);
    assert.equal(res.body.data.rows.length, 2);
    assert.equal(res.body.data.rows[1][2], 1);
    assert.match(ctx.mock.queries.at(-1), /LIMIT 200$/);
    assert.ok(res.body.data.ms >= 0);
  } finally {
    await ctx.close();
  }
});

test("查询：写了 LIMIT 就不再叠加", async () => {
  const ctx = await setup();
  try {
    await post(ctx.api.port, "query", { config: ctx.config, sql: "SELECT * FROM nb_task LIMIT 5" });
    const last = ctx.mock.queries.at(-1);
    assert.match(last, /LIMIT 5$/);
    assert.equal(last.match(/LIMIT/g).length, 1);
  } finally {
    await ctx.close();
  }
});

test("查询：写操作默认被拦，勾了允许才执行", async () => {
  const ctx = await setup();
  try {
    const blocked = await post(ctx.api.port, "query", { config: ctx.config, sql: "UPDATE nb_task SET priority = 'low'" });
    assert.equal(blocked.body.ok, false);
    assert.match(blocked.body.error.hint, /允许写操作/);
    assert.equal(ctx.mock.queries.length, 0);

    const allowed = await post(ctx.api.port, "query", {
      config: ctx.config, sql: "UPDATE nb_task SET priority = 'low'", allowWrite: true,
    });
    assert.equal(allowed.body.ok, true);
    assert.equal(allowed.body.data.affectedRows, 1);
  } finally {
    await ctx.close();
  }
});

test("查询：多条语句被拦（界面没有事务回滚）", async () => {
  const ctx = await setup();
  try {
    const res = await post(ctx.api.port, "query", { config: ctx.config, sql: "SELECT 1; SELECT 2" });
    assert.equal(res.body.ok, false);
    assert.match(res.body.error.hint, /一条/);
    assert.equal(ctx.mock.queries.length, 0);
  } finally {
    await ctx.close();
  }
});

test("查询报错：把 1146 翻成「先建表」", async () => {
  const ctx = await setup({
    handleQuery: () => ({ error: { errno: 1146, message: "Table 'nexusboard.nb_task' doesn't exist", sqlState: "42S02" } }),
  });
  try {
    const res = await post(ctx.api.port, "query", { config: ctx.config, sql: "SELECT * FROM nb_task" });
    assert.equal(res.body.ok, false);
    assert.ok(res.body.error.title.includes("表不存在"));
    assert.ok(res.body.error.hint.includes("一键建库建表"));
  } finally {
    await ctx.close();
  }
});
