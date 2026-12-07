/**
 * verify-mysql — 真实 MySQL 实例的端到端验证（明文 / TLS 两条路径）
 *
 * 用法：node scripts/verify-mysql.mjs [--host 127.0.0.1] [--port 3306] [--user root]
 *                                    [--password ...] [--database nb_verify]
 * 前置：目标 MySQL 必须开着；脚本只建一张 nb_verify.mysql_probe 临时表，
 *       结束前 DROP，不碰业务库。TLS 默认用自签证书（只加密不校链），
 *       TLS 关闭时仍可单独验证明文路径。
 */
import crypto from "node:crypto";
import { withConnection } from "./mysql.mjs";

const args = process.argv.slice(2);
const arg = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};
const cfg = {
  host: arg("host", "127.0.0.1"),
  port: Number(arg("port", 3306)),
  user: arg("user", "root"),
  password: arg("password", ""),
  database: arg("database", "nb_verify"),
};
const results = [];
function record(name, ok, detail) {
  results.push({ name, ok, detail });
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? " — " + detail : ""}`);
}

async function probe(label, tls) {
  const connCfg = { ...cfg, database: "", tls };
  try {
    const data = await withConnection(connCfg, async (c) => {
      const version = (await c.query("SELECT VERSION() AS v")).rows[0][0];
      await c.query(`CREATE DATABASE IF NOT EXISTS \`${cfg.database}\` CHARACTER SET utf8mb4`);
      await c.query(`USE \`${cfg.database}\``);
      await c.query("CREATE TABLE IF NOT EXISTS mysql_probe (id INT PRIMARY KEY AUTO_INCREMENT, title VARCHAR(80))");
      await c.query("DELETE FROM mysql_probe");
      await c.query("INSERT INTO mysql_probe(title) VALUES ('周会'),('评审'),('归档')");
      const all = await c.query("SELECT id, title AS 任务名称 FROM mysql_probe ORDER BY id");
      const page = await c.query("SELECT title FROM mysql_probe ORDER BY id LIMIT 2 OFFSET 1");
      const cipher = tls ? (await c.query("SHOW STATUS LIKE 'Ssl_cipher'")).rows[0]?.[1] : "";
      await c.query("DROP TABLE mysql_probe");
      return { version, encrypted: c.encrypted, cipher, rows: all.rows, cols: all.columns.map((x) => x.name), page: page.rows };
    });
    const ok = data.encrypted === !!tls && (!tls || !!data.cipher)
      && data.rows.length === 3 && data.cols.includes("任务名称") && data.page.length === 2;
    record(label, ok, `server=${data.version} cipher=${data.cipher || "none"} rows=${data.rows.length}`);
  } catch (err) {
    record(label, false, `${err.code || "ERROR"}: ${err.message}`);
  }
}

await probe("明文连接：握手 / 建库建表 / 中文列名 / 分页", false);
await probe("TLS 连接：加密握手 / 同一套查询", true);

const bad = results.filter((r) => !r.ok);
console.log(bad.length ? `RESULT: ${bad.length} FAILED` : "RESULT: ALL PASSED");
process.exitCode = bad.length ? 1 : 0;
