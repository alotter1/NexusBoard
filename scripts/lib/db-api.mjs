/**
 * db-api — 本地服务上的 MySQL 接口
 *
 * 浏览器不能开原始 TCP，所以「连库、建表、查询」都走本机服务的这几个路由：
 *   POST /__nexusboard/db/test       试连，顺带查一下目标库在不在
 *   POST /__nexusboard/db/tables     列出 nb_ 表与行数
 *   POST /__nexusboard/db/bootstrap  一键建库建表（可带当前看板数据）
 *   POST /__nexusboard/db/query      执行一条语句（默认只读）
 *
 * 三条硬约束：
 *   1. 只认同源请求。别让随便哪个网页往 127.0.0.1 发个 POST 就能用你的凭据连库。
 *   2. 服务端不信任客户端传来的 SQL：建表语句由本模块用 js/lib/db-sql.js 重新生成。
 *   3. 密码只在这一层用于握手，不进日志、不回显、不进错误消息。
 */
import { withConnection } from "../mysql.mjs";
import { buildBootstrapStatements, isValidIdentifier } from "../../js/lib/db-sql.js";
import {
  sanitizeDbConfig, validateDbConfig, guardQuery, withLimit, explainDbError, connectionLabel,
} from "../../js/lib/db-wizard.js";

const PREFIX = "/__nexusboard/db/";
const MAX_BODY = 512 * 1024;
const MAX_BOOTSTRAP_BODY = 4 * 1024 * 1024;
const MAX_ROWS = 500;
const QUERY_TIMEOUT = 15000;
const BOOTSTRAP_TIMEOUT = 60000;

function json(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-NexusBoard": "1",
  });
  res.end(body);
}

function fail(res, reason, extra = {}) {
  json(res, 200, { ok: false, error: { title: "请求没有通过校验", hint: reason, code: reason, known: true }, ...extra });
}

/** 只允许同源：Origin 必须与 Host 一致 */
function sameOrigin(req) {
  const origin = req.headers.origin;
  if (!origin) return true; // 同源 GET / curl 不带 Origin
  const host = req.headers.host || "";
  return origin === `http://${host}` || origin === `https://${host}`;
}

function readBody(req, limit) {
  return new Promise((resolve, reject) => {
    let size = 0;
    let tooBig = false;
    const chunks = [];
    req.on("data", (chunk) => {
      size += chunk.length;
      // 超限后只是不再缓存，但仍然把流读完：立刻销毁连接会让客户端看不到 413，
      // 只看到 ECONNRESET，排查时反而更费劲。
      if (size > limit) {
        tooBig = true;
        chunks.length = 0;
        return;
      }
      if (!tooBig) chunks.push(chunk);
    });
    req.on("end", () => {
      if (tooBig) {
        reject(Object.assign(new Error("请求体过大"), { code: "E2BIG" }));
        return;
      }
      if (!chunks.length) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString("utf8")));
      } catch {
        reject(Object.assign(new Error("请求体不是合法 JSON"), { code: "EJSON" }));
      }
    });
    req.on("error", reject);
  });
}

function readConfig(body) {
  const cfg = sanitizeDbConfig(body?.config);
  const issues = validateDbConfig(cfg).filter((i) => i.field !== "database");
  return { cfg, issues };
}

async function runStatements(conn, statements) {
  const steps = [];
  for (const s of statements) {
    const started = Date.now();
    try {
      const r = await conn.query(s.sql);
      steps.push({
        label: s.label, group: s.group, ok: true,
        ms: Date.now() - started, affectedRows: r.affectedRows || 0,
      });
    } catch (err) {
      steps.push({
        label: s.label, group: s.group, ok: false, ms: Date.now() - started,
        error: explainDbError(err), sql: s.sql.slice(0, 300),
      });
      return { steps, failed: explainDbError(err) };
    }
  }
  return { steps, failed: null };
}

async function listTables(conn, database) {
  const escaped = String(database).replace(/\\/g, "\\\\").replace(/'/g, "''");
  const res = await conn.query(
    `SELECT TABLE_NAME AS name, TABLE_ROWS AS rows_count, ENGINE AS engine, TABLE_TYPE AS type
     FROM information_schema.TABLES
     WHERE TABLE_SCHEMA = '${escaped}'
     ORDER BY TABLE_NAME`
  );
  return res.rows.map((r) => ({ name: r[0], rows: Number(r[1]) || 0, engine: r[2] || "", type: r[3] || "" }));
}

function withTimeout(promise, ms, label) {
  let timer = null;
  const guard = new Promise((_, reject) => {
    timer = setTimeout(() => {
      reject(Object.assign(new Error(`${label}超过 ${Math.round(ms / 1000)} 秒仍未完成，已放弃等待`), { code: "ETIMEDOUT" }));
    }, ms);
  });
  return Promise.race([promise, guard]).finally(() => clearTimeout(timer));
}

/* ---------- 各路由 ---------- */

async function handleTest(body, res) {
  const { cfg, issues } = readConfig(body);
  if (issues.length) {
    fail(res, issues[0].message);
    return;
  }
  try {
    const data = await withTimeout(withConnection({ ...cfg, database: "" }, async (conn) => {
      const version = await conn.query("SELECT VERSION() AS version");
      let databases = [];
      try {
        const dbs = await conn.query("SHOW DATABASES");
        databases = dbs.rows.map((r) => String(r[0]));
      } catch {
        // 没权限看库列表不影响连接本身
      }
      return { serverVersion: String(version.rows[0]?.[0] || ""), databases, encrypted: !!conn.encrypted };
    }), QUERY_TIMEOUT, "连接测试");
    json(res, 200, {
      ok: true,
      data: {
        serverVersion: data.serverVersion,
        connection: connectionLabel(cfg),
        encrypted: data.encrypted,
        database: cfg.database,
        databaseExists: data.databases.includes(cfg.database),
        databases: data.databases.slice(0, 40),
      },
    });
  } catch (err) {
    json(res, 200, { ok: false, error: explainDbError(err) });
  }
}

async function handleTables(body, res) {
  const { cfg, issues } = readConfig(body);
  if (issues.length) {
    fail(res, issues[0].message);
    return;
  }
  try {
    const tables = await withTimeout(withConnection(cfg, (conn) => listTables(conn, cfg.database)),
      QUERY_TIMEOUT, "读取表清单");
    json(res, 200, { ok: true, data: { database: cfg.database, tables } });
  } catch (err) {
    json(res, 200, { ok: false, error: explainDbError(err) });
  }
}

async function handleBootstrap(body, res) {
  const { cfg, issues } = readConfig(body);
  if (issues.length) {
    fail(res, issues[0].message);
    return;
  }
  const database = String(body?.database || cfg.database || "");
  if (!isValidIdentifier(database)) {
    fail(res, "库名只能是字母、数字、下划线，且不能以数字开头（例如 nexusboard）");
    return;
  }
  const createDatabase = body?.createDatabase !== false;
  const createTables = body?.createTables !== false;
  const seed = body?.seed && typeof body.seed === "object" ? body.seed : null;

  let plan;
  try {
    plan = buildBootstrapStatements({ database, createDatabase, createTables, seed });
  } catch (err) {
    fail(res, err.message);
    return;
  }

  try {
    const result = await withTimeout(withConnection({ ...cfg, database: "" }, async (conn) => {
      const run = await runStatements(conn, plan.statements);
      if (run.failed) return run;
      let tables = [];
      try {
        tables = await listTables(conn, database);
      } catch {
        tables = [];
      }
      return { ...run, tables };
    }), BOOTSTRAP_TIMEOUT, "建库建表");

    if (result.failed) {
      json(res, 200, {
        ok: false,
        error: result.failed,
        data: { database, steps: result.steps, summary: plan.summary },
      });
      return;
    }
    json(res, 200, {
      ok: true,
      data: {
        database,
        steps: result.steps,
        tables: result.tables || [],
        summary: plan.summary,
      },
    });
  } catch (err) {
    json(res, 200, { ok: false, error: explainDbError(err), data: { database, summary: plan.summary } });
  }
}

async function handleQuery(body, res) {
  const { cfg, issues } = readConfig(body);
  if (issues.length) {
    fail(res, issues[0].message);
    return;
  }
  const raw = String(body?.sql || "");
  if (!raw.trim()) {
    fail(res, "语句是空的，先写一句 SELECT 或点上面的示例");
    return;
  }
  if (raw.length > 20000) {
    fail(res, "语句太长了（上限 20000 字符）");
    return;
  }
  const guard = guardQuery(raw, { allowWrite: Boolean(body?.allowWrite) });
  if (!guard.ok) {
    fail(res, guard.reason);
    return;
  }
  const limit = Math.max(1, Math.min(MAX_ROWS, Number(body?.limit) || 200));
  const sql = guard.readOnly ? withLimit(guard.sql, limit) : guard.sql;

  try {
    const data = await withTimeout(withConnection(cfg, async (conn) => {
      const started = Date.now();
      const r = await conn.query(sql);
      const ms = Date.now() - started;
      const truncated = r.rows.length > limit;
      return {
        columns: r.columns,
        rows: truncated ? r.rows.slice(0, limit) : r.rows,
        rowCount: truncated ? limit : r.rows.length,
        totalRows: r.rows.length,
        truncated,
        affectedRows: r.affectedRows || 0,
        ms,
        sql,
        readOnly: guard.readOnly,
      };
    }), QUERY_TIMEOUT, "查询");
    json(res, 200, { ok: true, data });
  } catch (err) {
    json(res, 200, { ok: false, error: explainDbError(err), data: { sql } });
  }
}

/**
 * 统一入口。返回 true 表示这个请求归我处理（调用方不用再走静态文件）。
 */
export async function handleDbApi(req, res, url) {
  if (!url.pathname.startsWith(PREFIX)) return false;
  const route = url.pathname.slice(PREFIX.length);
  const allowed = new Set(["test", "tables", "bootstrap", "query"]);
  if (!allowed.has(route)) {
    json(res, 404, { ok: false, error: { title: "没有这个接口", hint: route, code: "ENOROUTE", known: true } });
    return true;
  }
  if (!sameOrigin(req)) {
    json(res, 403, {
      ok: false,
      error: { title: "跨站请求已被拒绝", hint: "只接受本应用页面发起的请求：换个网页连你的数据库是不允许的。", code: "ECROSSORIGIN", known: true },
    });
    return true;
  }
  if (req.method !== "POST") {
    json(res, 405, { ok: false, error: { title: "只接受 POST", hint: "该接口不需要在地址栏里打开。", code: "EMETHOD", known: true } });
    return true;
  }

  let body;
  try {
    body = await readBody(req, route === "bootstrap" ? MAX_BOOTSTRAP_BODY : MAX_BODY);
  } catch (err) {
    json(res, err.code === "E2BIG" ? 413 : 400, {
      ok: false,
      error: {
        title: err.code === "E2BIG" ? "请求体过大" : "请求格式不对",
        hint: err.code === "E2BIG" ? "要写入的数据太多了，建议只同步当前项目。" : err.message,
        code: err.code || "EBODY",
        known: true,
      },
    });
    return true;
  }

  if (route === "test") await handleTest(body, res);
  else if (route === "tables") await handleTables(body, res);
  else if (route === "bootstrap") await handleBootstrap(body, res);
  else await handleQuery(body, res);
  return true;
}

export const DB_API_PREFIX = PREFIX;
