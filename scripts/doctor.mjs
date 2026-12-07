#!/usr/bin/env node
/**
 * doctor — NexusBoard 启动环境体检（零依赖）
 *
 * 回答四件事：端口是否可用、Node/Python 运行时在哪里、入口文件是否齐全、
 * 浏览器与 MySQL 是否可达。输出结构化 JSON；`npm run doctor` 直接调用。
 * 只读探测，不修改任何文件、不启动服务。
 */
import { existsSync } from "node:fs";
import { createServer, connect } from "node:net";
import { spawnSync } from "node:child_process";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const PORT = Number(process.env.PORT || 8017);
const HOST = process.env.HOST || "127.0.0.1";

function probePort(port, host = HOST) {
  return new Promise((done) => {
    const server = createServer();
    let settled = false;
    const finish = (available, detail) => {
      if (settled) return;
      settled = true;
      done({ port, host, available, detail });
    };
    server.once("error", (err) => finish(false, err.code || err.message));
    server.listen(port, host, () => {
      server.close(() => finish(true, "可监听"));
    });
  });
}

function probeCommand(command, args) {
  const r = spawnSync(command, args, { encoding: "utf8", windowsHide: true });
  if (r.error) return { ok: false, version: "", detail: r.error.code || r.error.message };
  const version = (r.stdout || "").trim().split("\n")[0];
  return { ok: r.status === 0, version, detail: version ? "PATH 可用" : "无输出" };
}

function probePath(paths) {
  const found = paths.find((p) => existsSync(p));
  return { ok: Boolean(found), path: found || "", candidates: paths };
}

function probeMysql(port = 3306, host = HOST) {
  return new Promise((done) => {
    const socket = connect({ host, port });
    let settled = false;
    const finish = (ok, detail) => {
      if (settled) return;
      settled = true;
      socket.destroy();
      done({ host, port, ok, detail });
    };
    socket.setTimeout(1200);
    socket.once("connect", () => finish(true, "TCP 可连（不代表认证通过）"));
    socket.once("timeout", () => finish(false, "连接超时"));
    socket.once("error", (err) => finish(false, err.code || err.message));
  });
}

function probeEntryFiles() {
  const required = [
    "index.html",
    "package.json",
    "src/main.js",
    "js/app.js",
    "css/style.css",
    "NexusBoard.vbs",
    "启动NexusBoard.cmd",
    "scripts/serve.mjs",
    ".workbuddy",
  ];
  const missing = required.filter((p) => !existsSync(join(ROOT, p)));
  return { ok: missing.length === 0, required, missing };
}

function probeBrowser() {
  const candidates = [
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
    "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
    "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  ];
  return probePath(candidates);
}

async function run() {
  const nodePaths = [
    "C:/Program Files/nodejs/node.exe",
    join(process.env.LOCALAPPDATA || "", "Programs/nodejs/node.exe"),
  ];
  const pythonPaths = [
    "C:/Python313/python.exe",
    "C:/Python312/python.exe",
    "C:/Python311/python.exe",
    join(process.env.LOCALAPPDATA || "", "Programs/Python/Python313/python.exe"),
  ];
  const [port, nodePath, pythonPath, browser, mysql] = await Promise.all([
    probePort(PORT),
    Promise.resolve(probePath(nodePaths)),
    Promise.resolve(probePath(pythonPaths)),
    Promise.resolve(probeBrowser()),
    probeMysql(),
  ]);
  const node = probeCommand("node", ["--version"]);
  const python = probeCommand("py", ["--version"]);
  const entry = probeEntryFiles();
  const issues = [];
  if (!entry.ok) issues.push(`入口文件缺失：${entry.missing.join("、")}`);
  if (!node.ok && !nodePath.ok) issues.push("未找到 Node.js，工具链无法运行");
  if (!python.ok && !pythonPath.ok) issues.push("未找到 Python，启动器无回退运行时");
  if (!browser.ok) issues.push("未找到 Edge / Chrome，无法打开应用窗口");
  if (!port.available) issues.push(`端口 ${PORT} 已被占用（启动器会自动向后找空端口，Python 分支不会）`);
  const report = {
    at: new Date().toISOString(),
    root: ROOT,
    port,
    runtime: {
      node: { ...node, fallbackPath: nodePath.path },
      python: { ...python, fallbackPath: pythonPath.path },
    },
    entry,
    browser,
    mysql,
    issues,
    ok: issues.filter((i) => !i.startsWith("端口")).length === 0,
  };
  return report;
}

const asMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (asMain) {
  run().then((report) => {
    process.stdout.write(JSON.stringify(report, null, 2) + "\n");
    if (process.argv.includes("--strict") && !report.ok) process.exitCode = 1;
  });
}

export { run, probePort, probeCommand, probeEntryFiles, probeBrowser, probeMysql };
