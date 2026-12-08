/**
 * 本地静态服务 + 应用窗口启动器。
 *
 * 三种用法：
 *   双击 NexusBoard.vbs         → 隐藏控制台，开一个无地址栏的应用窗口（日常使用）
 *   双击 启动NexusBoard.cmd     → 保留控制台，能看到地址与报错（排障）
 *   node scripts/serve.mjs      → 脚本化调用，默认开浏览器标签页
 *
 * 为什么需要它：本项目用 ES Module，浏览器不允许从 file:// 加载模块。
 * 这里把「选端口 → 起服务 → 开窗口 → 关窗即停」合成一次双击。
 */
import http from "node:http";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { handleDbApi } from "./lib/db-api.mjs";
import { handleDavApi } from "./lib/dav-api.mjs";
import { readNetworkNow } from "./lib/net-time-server.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const HOST = "127.0.0.1";
const START_PORT = Number(process.env.PORT || 8017);
const MAX_TRIES = 20;
const APP_MODE = process.argv.includes("--app");
// 自动化 / CI 里只验证服务本身，不弹窗
const NO_WINDOW = process.env.NEXUSBOARD_NO_WINDOW === "1";
const AUTO_OPEN = APP_MODE || !process.argv.includes("--no-open");
const IDLE_TIMEOUT = Number(process.env.NEXUSBOARD_IDLE_MS || 3 * 60 * 1000); // 页面每 30s 心跳一次
const IDLE_CHECK = Math.min(30_000, Math.max(3_000, Math.round(IDLE_TIMEOUT / 4)));
const STARTUP_GRACE = 5 * 60 * 1000; // 首次创建浏览器配置可能较慢，这段时间内不因「没请求」退出
const PORT_FILE = path.join(os.tmpdir(), "nexusboard-port.txt");
/* 自动化（探针 / 端到端）需要一个自己的实例：既不能停掉用户正在用的窗口，
   也不该把自己的端口写进单实例文件，否则下次双击会开到测试实例上。 */
const ISOLATED = process.env.NEXUSBOARD_NO_SINGLE === "1";

// 应用窗口用独立配置目录：既保证「点开就是干净可用的界面」，
// 也让窗口生命周期能被本进程感知（关窗即停服务）。
const APP_PROFILE = process.platform === "win32"
  ? path.join(process.env.LOCALAPPDATA || path.join(os.homedir(), "AppData", "Local"), "NexusBoard", "app-profile")
  : path.join(os.homedir(), ".nexusboard", "app-profile");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
};

let lastHit = Date.now();
const startedAt = Date.now();
let sawRequest = false;

function resolveTarget(urlPath) {
  let rel;
  try {
    rel = decodeURIComponent(urlPath);
  } catch {
    return null;
  }
  if (rel === "/" || rel === "") rel = "/index.html";
  const file = path.resolve(ROOT, "." + rel);
  // 只允许读项目目录内的文件，挡住 ../ 之类的越界访问
  if (file !== ROOT && !file.startsWith(ROOT + path.sep)) return null;
  return file;
}

function handler(req, res) {
  lastHit = Date.now();
  sawRequest = true;
  const url = new URL(req.url, `http://${HOST}`);

  // 页面心跳：窗口关掉后心跳自然停止，服务据此退出
  if (url.pathname === "/__nexusboard/ping") {
    res.writeHead(204, { "Cache-Control": "no-store", "X-NexusBoard": "1" });
    res.end();
    return;
  }

  // 单实例探测：第二次双击时据此复用已在运行的服务，而不是再起一个
  if (url.pathname === "/__nexusboard/health") {
    res.writeHead(200, {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-NexusBoard": "1",
    });
    res.end(JSON.stringify({ app: "NexusBoard", ok: true }));
    return;
  }

  // 网络时间：页面要判断「今天几号」，而国内能直连的时间接口都不给 CORS 头，
  // 只能由本机服务代取。取不到就回 503，页面会安静地回退本机时钟。
  if (url.pathname === "/__nexusboard/now") {
    readNetworkNow().then((hit) => {
      const body = JSON.stringify(hit ? { ok: true, ts: hit.ts, source: hit.source } : { ok: false, source: "local" });
      res.writeHead(hit ? 200 : 503, {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store",
        "X-NexusBoard": "1",
      });
      res.end(body);
    }).catch(() => {
      if (!res.headersSent) res.writeHead(503, { "Content-Type": "application/json; charset=utf-8" });
      res.end(JSON.stringify({ ok: false, source: "local" }));
    });
    return;
  }

  // 数据库接口：浏览器不能开原始 TCP，所以 MySQL 的握手与查询都在这里做。
  // 这些路由只认本机同源请求，具体校验在 scripts/lib/db-api.mjs。
  if (url.pathname.startsWith("/__nexusboard/db/")) {
    handleDbApi(req, res, url).catch((err) => {
      if (res.headersSent) {
        res.end();
        return;
      }
      res.writeHead(500, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
      res.end(JSON.stringify({
        ok: false,
        error: { title: "服务端异常", hint: String(err?.message || err), code: "EINTERNAL", known: false },
      }));
    });
    return;
  }

  // WebDAV 代理：浏览器过不了别人的 CORS，只能让本机服务代跑。
  // 同样是同源校验 + POST，具体规则在 scripts/lib/dav-api.mjs。
  if (url.pathname.startsWith("/__nexusboard/dav/")) {
    handleDavApi(req, res, url).catch((err) => {
      if (res.headersSent) {
        res.end();
        return;
      }
      res.writeHead(500, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
      res.end(JSON.stringify({ ok: false, error: { title: "服务端异常", hint: String(err?.message || err), code: "EINTERNAL", known: true } }));
    });
    return;
  }

  const file = resolveTarget(url.pathname);
  if (!file) {
    res.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" }).end("403 越界访问");
    return;
  }
  fs.readFile(file, (err, data) => {
    if (err) {
      const code = err.code === "EISDIR" ? 403 : 404;
      res.writeHead(code, { "Content-Type": "text/plain; charset=utf-8" }).end(code === 404 ? "404 文件不存在" : "403 目录不可直接访问");
      return;
    }
    res.writeHead(200, {
      "Content-Type": MIME[path.extname(file).toLowerCase()] || "application/octet-stream",
      // 改完代码刷新即生效：缓存问题曾导致「改了却看不到变化」
      "Cache-Control": "no-cache, no-store, must-revalidate",
      "X-Content-Type-Options": "nosniff",
      "X-NexusBoard": "1",
    });
    res.end(data);
  });
}

function listen(port, triesLeft) {
  return new Promise((resolve, reject) => {
    const server = http.createServer(handler);
    server.once("error", (err) => {
      if (err.code === "EADDRINUSE" && triesLeft > 0) {
        resolve(listen(port + 1, triesLeft - 1));
        return;
      }
      reject(err);
    });
    server.listen(port, HOST, () => resolve({ server, port }));
  });
}

/* ---------- 找浏览器 ---------- */
function findBrowser() {
  if (process.platform !== "win32") return null;
  const candidates = [
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
    "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
    "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  ];
  return candidates.find((p) => fs.existsSync(p)) || null;
}

/* 应用窗口：无地址栏、无标签页，看起来就是一个桌面程序 */
function spawnAppWindow(url) {
  if (NO_WINDOW) return null;
  const exe = findBrowser();
  if (!exe) return null;
  try {
    fs.mkdirSync(APP_PROFILE, { recursive: true });
  } catch { /* 目录不可建时交给浏览器自己处理 */ }
  try {
    const child = spawn(exe, [
      `--app=${url}`,
      `--user-data-dir=${APP_PROFILE}`,
      "--window-size=1440,900",
      "--no-first-run",
      "--no-default-browser-check",
      "--disable-features=Translate",
    ], {
      stdio: "ignore",
      // 必须脱离父进程：非 detached 时窗口与启动它的进程绑定，
      // 而单实例分支只活几百毫秒就 exit，窗口会被一起带走 —— 表现就是「双击后闪一下没了」。
      detached: true,
      windowsHide: false,
    });
    // unref 让 Node 不因这个子进程而推迟退出；窗口此后独立存活。
    child.unref();
    return child;
  } catch {
    return null;
  }
}

function openTab(url) {
  if (NO_WINDOW) return;
  const cmd = process.platform === "win32" ? "cmd" : process.platform === "darwin" ? "open" : "xdg-open";
  const args = process.platform === "win32" ? ["/c", "start", "", url] : [url];
  try {
    spawn(cmd, args, { stdio: "ignore" }).on("error", () => { /* 地址已打印，可手动打开 */ });
  } catch {
    /* 同上 */
  }
}

/* ---------- 单实例：已在运行就直接开窗口 ---------- */
async function existingInstance() {
  let port;
  try {
    port = Number(fs.readFileSync(PORT_FILE, "utf8").trim());
  } catch {
    return null;
  }
  if (!port) return null;
  try {
    const res = await fetch(`http://${HOST}:${port}/__nexusboard/health`, { signal: AbortSignal.timeout(700) });
    if (!res.ok) return null;
    const data = await res.json();
    return data?.app === "NexusBoard" ? port : null;
  } catch {
    return null;
  }
}

let server = null;
let port = 0;

function shutdown(reason) {
  console.log(`  ${reason}，服务已停止。`);
  try {
    if (fs.readFileSync(PORT_FILE, "utf8").trim() === String(port)) fs.unlinkSync(PORT_FILE);
  } catch { /* 文件可能已被清理 */ }
  const done = () => process.exit(0);
  if (server) server.close(done);
  setTimeout(done, 800).unref();
}

const running = ISOLATED ? null : await existingInstance();
if (running) {
  const url = `http://${HOST}:${running}/index.html`;
  console.log(`  NexusBoard 已在运行：${url}`);
  if (!spawnAppWindow(url)) openTab(url);
  // 给浏览器留出把窗口创建出来的时间；子进程已 detached，这里退出不会再牵连窗口
  setTimeout(() => process.exit(0), 900);
} else {
  ({ server, port } = await listen(START_PORT, MAX_TRIES));
  const url = `http://${HOST}:${port}/index.html`;
  if (!ISOLATED) {
    try {
      fs.writeFileSync(PORT_FILE, String(port));
    } catch { /* 临时目录不可写时只是失去单实例能力，不影响使用 */ }
  }

  console.log("");
  console.log("  NexusBoard 已启动");
  console.log(`  地址：${url}`);
  console.log("  演示账号：admin / Nexus@2026");
  console.log("");

  if (APP_MODE && !NO_WINDOW) {
    const child = spawnAppWindow(url);
    if (child) {
      // 不能靠浏览器进程退出判断窗口关闭：Edge 首次创建配置时会另起进程、原进程先退。
      // 改用页面心跳（/__nexusboard/ping）判断，见下方空闲检查。
      console.log("  正在打开应用窗口。关闭该窗口后服务会自动退出。");
      child.on("exit", () => { /* 交由心跳判断，这里只保留监听避免未处理事件 */ });
      child.on("error", () => {
        console.log("  应用窗口启动失败，已改用默认浏览器打开。");
        openTab(url);
      });
    } else {
      console.log("  未找到 Edge / Chrome，已改用默认浏览器标签页打开。");
      openTab(url);
    }
  } else if (!APP_MODE) {
    console.log("  保持此窗口打开；关闭窗口即停止服务。");
    if (AUTO_OPEN) openTab(url);
  }
  console.log("");

  // 窗口关闭后页面不再心跳，无请求满 3 分钟即退出
  if (APP_MODE) {
    setInterval(() => {
      if (!sawRequest) {
        // 页面还没被打开过：冷启动宽限期内等着，超时才判定为「窗口没起来」
        if (Date.now() - startedAt > STARTUP_GRACE) shutdown("一直没有页面访问");
        return;
      }
      if (Date.now() - lastHit < IDLE_TIMEOUT) return;
      shutdown("窗口已关闭或长时间无访问");
    }, IDLE_CHECK).unref();
  }

  process.on("SIGINT", () => shutdown("收到中断信号"));
  process.on("SIGTERM", () => shutdown("收到终止信号"));
}
