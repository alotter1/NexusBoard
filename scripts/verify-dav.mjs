/**
 * verify-dav — WebDAV 数据源的真实链路验证
 *
 * 为什么要有这个脚本：单测只覆盖了 validateTarget 这个纯函数，
 * 401 / 409→MKCOL / 重定向 / 超限 / 密码不回显 这些都得有真服务器才跑得出来。
 * 这里自带一个按 RFC 4918 子集实现的 WebDAV 服务端（真 HTTP、真 Basic 认证、
 * 父目录缺失真的返回 409），前面挂真实的 serve.mjs 代理，
 * 浏览器该走的那条路（POST /__nexusboard/dav/*）一次不落。
 *
 * 用法：node scripts/verify-dav.mjs
 * 说明：只在本机回环地址上跑，不产生任何持久化文件；退出时关掉两端的服务。
 */
import http from "node:http";
import net from "node:net";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";

const USER = "nb";
const PASS = "pa/ss:w0rd";   // 故意塞分隔符，验证 base64 拼装没踩坑
const results = [];
function record(name, ok, detail) {
  results.push({ name, ok, detail });
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? " — " + detail : ""}`);
}

/* ────────────────────────── 被测的 WebDAV 服务端 ──────────────────────────
   只实现 NexusBoard 用到的四个方法。刻意严格：
   父目录不存在 → PUT / MKCOL 都返 409（这正是坚果云、Nextcloud 的行为）。 */
const files = new Map();
/* 目录一律按「不带尾斜杠」的规范形式存，否则 /dav/nb 与 /dav/nb/ 会被认成两个目录，
   父目录判断全错——这是服务端实现的经典坑，测试器自己也得干净。 */
const dirs = new Set(["/", "/dav", "/dav/nb"]);
const seen = [];                 // 收到的请求流水，用来验证 MKCOL 真的被发出去了

const canon = (p) => (p.length > 1 ? p.replace(/\/+$/, "") : "/");
const parentOf = (p) => {
  const c = canon(p);
  const i = c.lastIndexOf("/");
  return i <= 0 ? "/" : c.slice(0, i);
};

function xmlEscape(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
}

function davHandler(req, res) {
  const url = new URL(req.url, "http://127.0.0.1");
  const p = decodeURIComponent(url.pathname);
  const auth = req.headers.authorization || "";
  const want = "Basic " + Buffer.from(`${USER}:${PASS}`).toString("base64");
  const chunks = [];
  req.on("data", (c) => chunks.push(c));
  req.on("end", () => {
    const body = Buffer.concat(chunks);
    seen.push({ method: req.method, path: p, auth: auth === want, bytes: body.length });

    // 302：验证代理确实按 redirect: follow 走
    if (p.startsWith("/redir/")) {
      res.writeHead(302, { Location: "/dav/nb/state.json" });
      res.end();
      return;
    }
    if (auth !== want) {
      res.writeHead(401, { "WWW-Authenticate": 'Basic realm="nb"' });
      res.end("unauthorized");
      return;
    }

    if (req.method === "PROPFIND") {
      const key = canon(p);
      const exists = files.has(key) || dirs.has(key);
      if (!exists) {
        res.writeHead(404);
        res.end();
        return;
      }
      const isDir = dirs.has(key);
      const xml = `<?xml version="1.0" encoding="utf-8"?>
<d:multistatus xmlns:d="DAV:"><d:response><d:href>${xmlEscape(key)}</d:href>
<d:propstat><d:prop><d:resourcetype>${isDir ? "<d:collection/>" : ""}</d:resourcetype>
<d:getcontentlength>${isDir ? 0 : Buffer.byteLength(files.get(key))}</d:getcontentlength>
</d:prop><d:status>HTTP/1.1 200 OK</d:status></d:propstat></d:response></d:multistatus>`;
      res.writeHead(207, { "Content-Type": "application/xml; charset=utf-8" });
      res.end(xml);
      return;
    }

    if (req.method === "GET") {
      if (!files.has(canon(p))) {
        res.writeHead(404);
        res.end();
        return;
      }
      res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
      res.end(files.get(canon(p)));
      return;
    }

    if (req.method === "PUT") {
      if (!dirs.has(parentOf(p))) {
        res.writeHead(409);          // Conflict：父集合不存在
        res.end();
        return;
      }
      const existed = files.has(canon(p));
      files.set(canon(p), body.toString("utf8"));
      res.writeHead(existed ? 204 : 201);
      res.end();
      return;
    }

    if (req.method === "MKCOL") {
      const key = canon(p);
      if (dirs.has(key)) {
        res.writeHead(405);
        res.end();
        return;
      }
      if (!dirs.has(parentOf(p))) {
        res.writeHead(409);
        res.end();
        return;
      }
      dirs.add(key);
      res.writeHead(201);
      res.end();
      return;
    }

    res.writeHead(405);
    res.end();
  });
}

function listen(server) {
  return new Promise((resolve) => server.listen(0, "127.0.0.1", () => resolve(server.address().port)));
}

/* ─────────────────────────────── 辅助 ─────────────────────────────── */
const dav = http.createServer(davHandler);
const davPort = await listen(dav);
const davBase = `http://127.0.0.1:${davPort}`;

/** 找一个空闲端口给 serve.mjs，避免和正在运行的实例抢 */
function freePort() {
  return new Promise((resolve) => {
    const s = net.createServer();
    s.listen(0, "127.0.0.1", () => {
      const p = s.address().port;
      s.close(() => resolve(p));
    });
  });
}

/* ──────────────────── 启动真实的 serve.mjs（代理那一层） ──────────────────── */
const appPort = await freePort();
const appBase = `http://127.0.0.1:${appPort}`;
/* serve.mjs 把端口号写在 os.tmpdir() 里做单实例判断。真机上很可能已经开着一个
   NexusBoard，那样子进程会认定「已有实例」直接退出。给它一个独立的临时目录，
   两边各写各的端口文件，互不打扰——不改产品代码，也不动用户正在跑的那个窗口。 */
const sandboxTmp = fs.mkdtempSync(path.join(os.tmpdir(), "nb-dav-"));
const child = spawn(process.execPath, ["scripts/serve.mjs", "--no-open"], {
  cwd: process.cwd(),
  env: { ...process.env, PORT: String(appPort), TEMP: sandboxTmp, TMP: sandboxTmp, TMPDIR: sandboxTmp },
  stdio: ["ignore", "pipe", "pipe"],
});
let childOut = "";
child.stdout.on("data", (d) => { childOut += d; });
child.stderr.on("data", (d) => { childOut += d; });

async function waitHealthy(base, ms) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    try {
      const r = await fetch(`${base}/__nexusboard/health`, { signal: AbortSignal.timeout(300) });
      if (r.ok) return true;
    } catch { /* 还没起来 */ }
    await new Promise((r) => setTimeout(r, 120));
  }
  return false;
}

let usingRealServe = await waitHealthy(appBase, 6000);
let proxyBase = appBase;

if (!usingRealServe) {
  // 兜底：直接挂同一个 handleDavApi（仍是真 HTTP），把「serve 没起来」如实报出来
  const { handleDavApi } = await import("./lib/dav-api.mjs");
  const fallback = http.createServer((req, res) => {
    const url = new URL(req.url, "http://127.0.0.1");
    handleDavApi(req, res, url).catch((e) => { res.writeHead(500); res.end(String(e)); });
  });
  proxyBase = `http://127.0.0.1:${await listen(fallback)}`;
  record("代理层就绪", false, "serve.mjs 未能在 6 秒内起来，改用直挂 handleDavApi 兜底");
} else {
  record("代理层就绪", true, `serve.mjs 真实进程 :${appPort}`);
}

async function call(action, payload, { origin, method = "POST" } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (origin) headers.Origin = origin;
  const res = await fetch(`${proxyBase}/__nexusboard/dav/${action}`, {
    method,
    headers,
    body: method === "POST" ? JSON.stringify(payload) : undefined,
  });
  let out = null;
  try { out = await res.json(); } catch { /* 非 JSON 响应 */ }
  return { http: res.status, body: out };
}

const target = (p) => `${davBase}${p}`;
const cred = { username: USER, password: PASS };
const bad = (r) => r?.body?.error?.code || (r ? `HTTP ${r.http}` : "无响应");
const allBodies = [];   // 存下每个响应原文，最后统一查密码有没有漏出去

async function expect(name, run) {
  try {
    const r = await run();
    allBodies.push(JSON.stringify(r));
    return r;
  } catch (err) {
    record(name, false, `抛异常：${err?.message || err}`);
    return null;
  }
}

/* ─────────────────────────────── 用例 ─────────────────────────────── */

// 1. 探测已存在的目录
{
  const r = await expect("probe 已存在的目录", () => call("probe", { url: target("/dav/nb"), ...cred }));
  record("probe 已存在的目录 → 207", r?.body?.ok === true, `status=${r?.body?.status} http=${r?.http}`);
}

// 2. 探测「文件还不存在」——首次写入前最典型的场景
{
  const r = await expect("probe 首次同步前的目标文件", () => call("probe", { url: target("/dav/nb/state.json"), ...cred }));
  record("probe 文件尚未创建时不应报错", r?.body?.ok === true, r?.body?.ok ? `status=${r.body.status}` : `返回 ${bad(r)}：${r?.body?.error?.hint}`);
}

// 3. 读一个不存在的文件：这是「还没有数据」，不是错误
{
  const r = await expect("read 不存在的文件", () => call("read", { url: target("/dav/nb/state.json"), ...cred }));
  record("read 404 → data 为 null 且 ok", r?.body?.ok === true && r.body.data === null, `status=${r?.body?.status}`);
}

// 4. 写入到不存在的子目录：必须 409 → MKCOL → PUT 重试
{
  const before = seen.length;
  const payload = { projects: [{ id: "p1", name: "客户中台" }], tasks: [{ id: "t1", title: "联调评审" }], version: 8 };
  const r = await expect("write 到不存在的目录", () => call("write", { url: target("/dav/fresh/state.json"), data: payload, ...cred }));
  const flow = seen.slice(before).map((x) => `${x.method} ${x.path}`).join(" → ");
  record("write 触发 409 → MKCOL → PUT", r?.body?.ok === true, flow || "无请求流水");
  record("MKCOL 确实被发出且落在父目录", /MKCOL \/dav\/fresh\/?(\s|→|$)/.test(flow), flow);
}

// 5. 回读，逐字段比对（含中文）
{
  const r = await expect("read 刚写入的文件", () => call("read", { url: target("/dav/fresh/state.json"), ...cred }));
  const d = r?.body?.data;
  const same = d && d.projects?.[0]?.name === "客户中台" && d.tasks?.[0]?.title === "联调评审" && d.version === 8;
  record("写入内容原样回读（中文不乱码）", !!same, same ? "projects/tasks/version 全部一致" : `拿到 ${JSON.stringify(d)?.slice(0, 80)}`);
}

// 6. 覆盖写：同一路径第二次 PUT 应当是 204 而不是 201
{
  const before = seen.length;
  const r = await expect("覆盖写", () => call("write", { url: target("/dav/fresh/state.json"), data: { version: 8, note: "第二次" }, ...cred }));
  const last = seen.slice(before).filter((x) => x.method === "PUT").pop();
  record("覆盖写成功且没有多余的 MKCOL", r?.body?.ok === true && seen.slice(before).every((x) => x.method === "PUT"), `status=${r?.body?.status}`);
}

// 7. 认证失败
{
  const r = await expect("错误密码", () => call("read", { url: target("/dav/nb/state.json"), username: USER, password: "wrong" }));
  record("错误密码 → EAUTH", r?.body?.error?.code === "EAUTH", `${bad(r)}：${r?.body?.error?.hint || ""}`);
}
{
  const r = await expect("完全不带账号", () => call("read", { url: target("/dav/nb/state.json") }));
  record("不带账号 → EAUTH（不静默当匿名）", r?.body?.error?.code === "EAUTH", bad(r));
}

// 8. 地址校验
{
  const r = await expect("file: 协议", () => call("read", { url: "file:///C:/Windows/win.ini", ...cred }));
  record("file: 被拒绝（防读本机文件）", r?.body?.error?.code === "EURL", r?.body?.error?.hint || "");
}
{
  const r = await expect("地址内嵌账号", () => call("read", { url: `http://u:p@127.0.0.1:${davPort}/dav/nb/state.json`, ...cred }));
  record("地址内嵌账号被拒绝", r?.body?.error?.code === "EURL", r?.body?.error?.hint || "");
}

// 9. 方法语义
{
  const r = await expect("GET 方法", () => call("probe", null, { method: "GET" }));
  record("非 POST → 405 EMETHOD", r?.http === 405 && r?.body?.error?.code === "EMETHOD", `http=${r?.http}`);
}

// 10. 跨站请求
{
  const r = await expect("跨站 Origin", () => call("read", { url: target("/dav/nb/state.json"), ...cred }, { origin: "http://evil.example.com" }));
  record("跨站 Origin → 403 ECROSSORIGIN", r?.http === 403 && r?.body?.error?.code === "ECROSSORIGIN", `http=${r?.http}`);
}
{
  const r = await expect("同源 Origin", () => call("read", { url: target("/dav/nb/state.json"), ...cred }, { origin: proxyBase }));
  record("同源 Origin 正常放行", r?.body?.ok === true, `http=${r?.http}`);
}

// 11. 重定向
{
  await fetch(`${davBase}/dav/nb/state.json`, {
    method: "PUT",
    headers: { Authorization: "Basic " + Buffer.from(`${USER}:${PASS}`).toString("base64") },
    body: JSON.stringify({ version: 8, via: "redirect" }),
  });
  const r = await expect("302 跳转", () => call("read", { url: target("/redir/state.json"), ...cred }));
  record("302 跳转后仍能读到内容", r?.body?.ok === true && r?.body?.data?.via === "redirect", `status=${r?.body?.status}`);
}

// 12. 内容不是 JSON
{
  await fetch(`${davBase}/dav/nb/notes.txt`, {
    method: "PUT",
    headers: { Authorization: "Basic " + Buffer.from(`${USER}:${PASS}`).toString("base64") },
    body: "这只是个普通文本",
  });
  const r = await expect("非 JSON 文件", () => call("read", { url: target("/dav/nb/notes.txt"), ...cred }));
  record("非 JSON → EFORMAT（不把脏数据塞进看板）", r?.body?.error?.code === "EFORMAT", bad(r));
}

// 13. 请求体超 4 MB
{
  const huge = { pad: "x".repeat(4.2 * 1024 * 1024) };
  const r = await expect("超大请求体", () => call("write", { url: target("/dav/nb/state.json"), data: huge, ...cred }));
  record("请求体超限被挡", r?.body?.ok === false, `${bad(r)}：${r?.body?.error?.hint || ""}`);
}

// 14. 响应超 8 MB
{
  await fetch(`${davBase}/dav/nb/big.json`, {
    method: "PUT",
    headers: { Authorization: "Basic " + Buffer.from(`${USER}:${PASS}`).toString("base64") },
    body: JSON.stringify({ pad: "y".repeat(8.6 * 1024 * 1024) }),
  });
  const r = await expect("超大响应体", () => call("read", { url: target("/dav/nb/big.json"), ...cred }));
  record("响应体超限被挡", r?.body?.ok === false, `${bad(r)}：${r?.body?.error?.hint || ""}`);
}

// 15. 网络错误要说人话
{
  const deadPort = await freePort();
  const r = await expect("连不通的端口", () => call("read", { url: `http://127.0.0.1:${deadPort}/x.json`, ...cred }));
  record("连不通 → 中文提示而非原始 ENET", r?.body?.ok === false && /拒绝连接|超时|解析失败/.test(r?.body?.error?.hint || ""), r?.body?.error?.hint || bad(r));
}

// 16. 密码不外泄
{
  const leakedInBody = allBodies.some((b) => b.includes(PASS) || b.includes(Buffer.from(`${USER}:${PASS}`).toString("base64")));
  record("响应体不含密码 / Basic 凭据", !leakedInBody, leakedInBody ? "发现密码残留" : "全部响应已检查");
  const leakedInLog = childOut.includes(PASS);
  record("服务端日志不含密码", !leakedInLog, leakedInLog ? "stdout 里出现了密码" : "stdout 干净");
}

/* ─────────────────────────────── 收尾 ─────────────────────────────── */
child.kill();
dav.close();
await new Promise((r) => setTimeout(r, 150));
try { fs.rmSync(sandboxTmp, { recursive: true, force: true }); } catch { /* 临时目录清理失败不影响结论 */ }

const failed = results.filter((r) => !r.ok);
console.log("");
console.log(`共 ${results.length} 项，通过 ${results.length - failed.length}，失败 ${failed.length}`);
if (failed.length) {
  console.log("失败项：");
  for (const f of failed) console.log(`  - ${f.name}（${f.detail}）`);
}
console.log(failed.length ? "RESULT: FAILED" : "RESULT: ALL PASSED");
process.exitCode = failed.length ? 1 : 0;
