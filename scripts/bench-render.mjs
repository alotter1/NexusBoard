#!/usr/bin/env node
/**
 * bench-render — 看板渲染压测
 *
 * 「要不要做虚拟滚动」不该靠猜。这里用真实浏览器灌进 N 条任务，
 * 量「切回看板」这一步的耗时（同步渲染 + 强制布局），给出分批渲染前后的对比。
 *
 * 用法：
 *   node scripts/bench-render.mjs            # 默认 2000 条
 *   node scripts/bench-render.mjs 500 2000   # 指定几档任务量
 */
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import http from "node:http";
import { STORAGE_KEY } from "../src/utils/storage-keys.js";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const PORT = 8791;
const CDP = 9333;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function findBrowser() {
  return [
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
    "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
    "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
    "/usr/bin/google-chrome",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  ].find((p) => existsSync(p));
}

async function waitFor(label, fn, timeout = 20000) {
  const until = Date.now() + timeout;
  while (Date.now() < until) {
    try {
      if (await fn()) return true;
    } catch { /* 还没起来 */ }
    await sleep(150);
  }
  throw new Error(`等待超时：${label}`);
}

class Conn {
  constructor(ws) {
    this.ws = ws;
    this.seq = 0;
    this.pending = new Map();
    ws.onmessage = (e) => {
      const msg = JSON.parse(e.data);
      const hit = msg.id && this.pending.get(msg.id);
      if (!hit) return;
      this.pending.delete(msg.id);
      if (msg.error) hit.reject(new Error(JSON.stringify(msg.error)));
      else hit.resolve(msg.result);
    };
  }
  send(method, params = {}) {
    const id = ++this.seq;
    return new Promise((res, rej) => {
      this.pending.set(id, { resolve: res, reject: rej });
      this.ws.send(JSON.stringify({ id, method, params }));
      setTimeout(() => this.pending.delete(id) && rej(new Error(`CDP 超时 ${method}`)), 30000);
    });
  }
  async eval(expression) {
    const r = await this.send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r.result.value;
  }
}

async function main() {
  const counts = process.argv.slice(2).map(Number).filter((n) => n > 0);
  const sizes = counts.length ? counts : [2000];
  const exe = findBrowser();
  if (!exe) throw new Error("未找到 Edge / Chrome");

  // serve.mjs 从环境变量取端口（它自己的 --port 参数并不存在，别想当然）
  const server = spawn(process.execPath, [join(ROOT, "scripts/serve.mjs"), "--no-open"], {
    cwd: ROOT, stdio: "ignore", env: { ...process.env, PORT: String(PORT) },
  });
  await waitFor("本地服务", async () => {
    const r = await fetch(`http://127.0.0.1:${PORT}/index.html`);
    return r.ok;
  });

  const profile = mkdtempSync(join(tmpdir(), "nb-bench-"));
  const browser = spawn(exe, [
    "--headless=new", "--disable-gpu", "--no-sandbox", "--hide-scrollbars",
    `--remote-debugging-port=${CDP}`, `--user-data-dir=${profile}`,
    "--window-size=1440,900", "about:blank",
  ], { stdio: "ignore" });

  try {
    await waitFor("调试端口", async () => (await (await fetch(`http://127.0.0.1:${CDP}/json/list`)).json()).some((t) => t.type === "page"));
    const targets = await (await fetch(`http://127.0.0.1:${CDP}/json/list`)).json();
    const page = targets.find((t) => t.type === "page");
    const ws = new WebSocket(page.webSocketDebuggerUrl);
    await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
    const cdp = new Conn(ws);
    await cdp.send("Page.enable");
    await cdp.send("Runtime.enable");
    await cdp.send("Page.navigate", { url: `http://127.0.0.1:${PORT}/index.html` });
    // 等到本地快照真的写下来了再灌数据：第一次进页面时 localStorage 还可能是空的
    await waitFor("应用启动", async () =>
      (await cdp.eval(`(() => { try { return !!JSON.parse(localStorage.getItem('${STORAGE_KEY}')).projects[0]; } catch { return false; } })()`)) === true
    );

    console.log("任务数\t渲染+布局(ms)\tDOM 卡片数\t备注");
    for (const n of sizes) {
      const stat = await cdp.eval(`(() => {
        const KEY = ${JSON.stringify(STORAGE_KEY)};
        const snap = JSON.parse(localStorage.getItem(KEY));
        const proj = snap.projects[0];
        const cols = snap.columns.filter(c => c.projectId === proj.id);
        const base = snap.tasks[0] || {};
        const tasks = [];
        for (let i = 0; i < ${n}; i++) {
          const col = cols[i % cols.length];
          tasks.push({
            ...base,
            id: "bench-" + i,
            projectId: proj.id,
            columnId: col.id,
            code: "B-" + i,
            title: "压测任务 " + i,
            priority: ["urgent", "high", "medium", "low"][i % 4],
            due: i % 7 === 0 ? "2026-12-01" : "",
            assignee: i % 3 === 0 ? "小林" : "",
            estimate: (i % 8) + 1,
            tags: i % 4 === 0 ? ["压测"] : [],
            subtasks: i % 5 === 0 ? [{ id: "s1", title: "子项", done: i % 2 === 0 }] : [],
            comments: [],
            createdAt: Date.now() - i * 3600000,
            completedAt: null,
            archived: false,
          });
        }
        snap.tasks = tasks;
        localStorage.setItem(KEY, JSON.stringify(snap));
        return tasks.length;
      })()`).catch(() => 0);

      await cdp.send("Page.navigate", { url: `http://127.0.0.1:${PORT}/index.html` });
      await waitFor("看板就绪", async () => (await cdp.eval("!!document.querySelector('#board .column')")) === true);
      await sleep(400);

      const measured = await cdp.eval(`(() => {
        const nav = (v) => document.querySelector('[data-view="' + v + '"]').click();
        const t0 = performance.now();
        nav("dashboard");
        nav("board");
        // 强制布局：只测 innerHTML 解析会低估真实成本
        const h = document.getElementById("board").getBoundingClientRect().height;
        const t1 = performance.now();
        return { ms: +(t1 - t0).toFixed(1), cards: document.querySelectorAll("#board .card").length, height: Math.round(h) };
      })()`);
      console.log(`${stat}\t${measured.ms}\t${measured.cards}\t列高 ${measured.height}px`);
    }
  } finally {
    browser.kill();
    server.kill();
  }
}

main().catch((err) => {
  console.error("压测失败：", err.message);
  process.exitCode = 1;
});
