/**
 * MySQL 协议客户端的测试
 *
 * 不用真 MySQL：`mock-mysql.mjs` 会真的发握手包、校验认证响应、解析 COM_QUERY，
 * 所以这里验的是「线上字节对不对」，而不是「函数被调用过」。
 * 覆盖：两种认证插件（含 caching_sha2 的 RSA 完整认证）、拆包握手、
 * 结果集类型、错误码透传、连接被拒、TLS 加密握手与证书校验。
 */
import test from "node:test";
import assert from "node:assert/strict";
import net from "node:net";

import {
  connect, withConnection, nativePassword, cachingSha2Password, authResponse,
} from "../../scripts/mysql.mjs";
import { startMockMysql } from "./mock-mysql.mjs";

const PASSWORD = "Nexus@2026";
const NONCE = Buffer.from([...Array(20).keys()]);

/* ---------- 认证算法 ---------- */

test("nativePassword：与独立算出的向量一致（20 字节）", () => {
  // 向量由 Python hashlib 独立算出，避免「自己验自己」
  assert.equal(nativePassword(PASSWORD, NONCE).toString("hex"),
    "1a2493b01e9a34f64f22f5fa10d5c82f2ba4e57f");
  assert.equal(nativePassword(PASSWORD, NONCE).length, 20);
});

test("cachingSha2Password：SHA256 版本同样对得上向量", () => {
  assert.equal(cachingSha2Password(PASSWORD, NONCE).toString("hex"),
    "2a527a53a1bf6f8c0eace69889a795c951f4c6b426f31458ae62d9d25a1a8be5");
  assert.equal(cachingSha2Password(PASSWORD, NONCE).length, 32);
});

test("空密码：两种插件都返回零长度，而不是哈希空串", () => {
  assert.equal(nativePassword("", NONCE).length, 0);
  assert.equal(cachingSha2Password("", NONCE).length, 0);
});

test("未知认证插件：明确报 2059，不发一个空响应蒙过去", () => {
  assert.throws(() => authResponse("auth_socket", PASSWORD, NONCE), (err) => {
    assert.equal(err.errno, 2059);
    assert.match(err.message, /auth_socket/);
    return true;
  });
});

/* ---------- 真实握手 ---------- */

test("mysql_native_password：握手 → 查询 → 结果集", async () => {
  const mock = await startMockMysql();
  const conn = await connect({ host: "127.0.0.1", port: mock.port, user: "root", password: PASSWORD });
  try {
    const res = await conn.query("SELECT VERSION()");
    assert.equal(res.columns[0].name, "version");
    assert.deepEqual(res.rows, [["8.0.36-mock"]]);
    assert.equal(conn.serverVersion, "8.0.36-mock");
    assert.equal(mock.authAttempts[0].plugin, "mysql_native_password");
    assert.equal(mock.authAttempts[0].ok, true);
  } finally {
    conn.end();
    await mock.close();
  }
});

test("密码错误：透传 1045 与 ER_ACCESS_DENIED_ERROR", async () => {
  const mock = await startMockMysql();
  try {
    await assert.rejects(
      connect({ host: "127.0.0.1", port: mock.port, user: "root", password: "wrong" }),
      (err) => {
        assert.equal(err.errno, 1045);
        assert.equal(err.code, "ER_ACCESS_DENIED_ERROR");
        return true;
      }
    );
    assert.equal(mock.authAttempts[0].ok, false);
  } finally {
    await mock.close();
  }
});

test("caching_sha2_password：走完整认证，用服务端公钥 RSA 加密密码", async () => {
  const mock = await startMockMysql({ plugin: "caching_sha2_password" });
  const conn = await connect({ host: "127.0.0.1", port: mock.port, user: "root", password: PASSWORD });
  try {
    const res = await conn.query("SELECT 1");
    assert.equal(res.rows.length, 2);
    const attempt = mock.authAttempts[0];
    assert.equal(attempt.plugin, "caching_sha2_password");
    assert.equal(attempt.mode, "full");
    assert.equal(attempt.ok, true);
  } finally {
    conn.end();
    await mock.close();
  }
});

test("caching_sha2_password：密码不对时不是「连上了但查不了」", async () => {
  const mock = await startMockMysql({ plugin: "caching_sha2_password" });
  try {
    await assert.rejects(
      connect({ host: "127.0.0.1", port: mock.port, user: "root", password: "nope" }),
      (err) => err.errno === 1045
    );
    assert.equal(mock.authAttempts[0].ok, false);
  } finally {
    await mock.close();
  }
});

test("握手包被拆成两段到达时能拼回来", async () => {
  const mock = await startMockMysql({ splitHandshake: true });
  const conn = await connect({ host: "127.0.0.1", port: mock.port, user: "root", password: PASSWORD });
  try {
    const res = await conn.query("SELECT VERSION()");
    assert.equal(res.rows[0][0], "8.0.36-mock");
  } finally {
    conn.end();
    await mock.close();
  }
});

test("指定库名：认证后自动 USE，后续语句落在同一个库", async () => {
  const mock = await startMockMysql();
  const conn = await connect({ host: "127.0.0.1", port: mock.port, user: "root", password: PASSWORD, database: "nexusboard" });
  try {
    assert.match(mock.queries[0], /^USE `nexusboard`$/);
  } finally {
    conn.end();
    await mock.close();
  }
});

/* ---------- 结果集与错误 ---------- */

test("结果集：数字列转成 number，NULL 保持 null，文本原样", async () => {
  const mock = await startMockMysql({
    handleQuery: () => ({
      resultset: {
        columns: [{ name: "n", type: 8 }, { name: "s", type: 253 }, { name: "e", type: 3 }],
        rows: [["42", "第 4 行", null], ["0", "", "7"]],
      },
    }),
  });
  const conn = await connect({ host: "127.0.0.1", port: mock.port, user: "root", password: PASSWORD });
  try {
    const res = await conn.query("SELECT n, s, e FROM t");
    assert.deepEqual(res.rows, [[42, "第 4 行", null], [0, "", 7]]);
    assert.equal(res.rowCount, 2);
  } finally {
    conn.end();
    await mock.close();
  }
});

test("写语句：返回 affectedRows，行集为空", async () => {
  const mock = await startMockMysql({ handleQuery: () => ({ affectedRows: 3 }) });
  const conn = await connect({ host: "127.0.0.1", port: mock.port, user: "root", password: PASSWORD });
  try {
    const res = await conn.query("UPDATE nb_task SET priority = 'high'");
    assert.equal(res.affectedRows, 3);
    assert.deepEqual(res.rows, []);
    assert.deepEqual(res.columns, []);
  } finally {
    conn.end();
    await mock.close();
  }
});

test("查询报错：1146 变成 ER_NO_SUCH_TABLE，消息不被吞", async () => {
  const mock = await startMockMysql({
    handleQuery: () => ({ error: { errno: 1146, message: "Table 'db.nb_task' doesn't exist", sqlState: "42S02" } }),
  });
  const conn = await connect({ host: "127.0.0.1", port: mock.port, user: "root", password: PASSWORD });
  try {
    await assert.rejects(conn.query("SELECT * FROM nb_task"), (err) => {
      assert.equal(err.errno, 1146);
      assert.equal(err.code, "ER_NO_SUCH_TABLE");
      assert.equal(err.sqlState, "42S02");
      assert.match(err.message, /doesn't exist/);
      return true;
    });
  } finally {
    conn.end();
    await mock.close();
  }
});

test("连接被拒：把 ECONNREFUSED 原样交给上层去翻译", async () => {
  const server = net.createServer();
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const port = server.address().port;
  await new Promise((r) => server.close(r));
  await assert.rejects(
    connect({ host: "127.0.0.1", port, user: "root", password: PASSWORD, connectTimeout: 2000 }),
    (err) => err.code === "ECONNREFUSED"
  );
});

test("连接关闭后再查询会立刻失败，而不是挂住", async () => {
  const mock = await startMockMysql();
  const conn = await connect({ host: "127.0.0.1", port: mock.port, user: "root", password: PASSWORD });
  conn.end();
  await assert.rejects(conn.query("SELECT 1"), (err) => err.code === "ECONNRESET");
  await mock.close();
});

test("withConnection：正常返回，异常也会断开连接", async () => {
  const mock = await startMockMysql();
  const value = await withConnection({ host: "127.0.0.1", port: mock.port, user: "root", password: PASSWORD },
    async (conn) => (await conn.query("SELECT VERSION()")).rows[0][0]);
  assert.equal(value, "8.0.36-mock");
  await assert.rejects(
    withConnection({ host: "127.0.0.1", port: mock.port, user: "root", password: PASSWORD }, async () => {
      throw new Error("业务失败");
    }),
    /业务失败/
  );
  await mock.close();
});

test("缺用户名：不发握手包，直接拒绝", async () => {
  await assert.rejects(connect({ host: "127.0.0.1", port: 1, user: "" }), (err) => err.code === "EINVALID");
});


/* ---------- TLS：纯逻辑与拒绝路径（完整握手由真实实例脚本实证） ---------- */

test("服务端未声明 SSL 能力时：要求 TLS 则拒绝，且不发明文凭据", async () => {
  const mock = await startMockMysql();
  try {
    await assert.rejects(
      connect({ host: "127.0.0.1", port: mock.port, user: "root", password: PASSWORD, tls: true }),
      (err) => err.code === "ENOTLS" && /明文/.test(err.message)
    );
    assert.equal(mock.authAttempts.length, 0, "认证阶段不应收到任何凭据");
  } finally {
    await mock.close();
  }
});

