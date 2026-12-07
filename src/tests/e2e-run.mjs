/**
 * NexusBoard 端到端测试（真实浏览器流程）
 *
 * 运行：node src/tests/e2e-run.mjs
 * 依赖：Node 18+（内置 fetch / WebSocket）、本机 Edge 或 Chrome。
 * 说明：自启静态服务与无头浏览器，逐项驱动真实 DOM 交互并断言，
 *      结果写入 docs/e2e-results.json，截图写入 docs/e2e/。
 */
import http from "node:http";
import fs from "node:fs";
import fsp from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawn, spawnSync } from "node:child_process";
import { handleDbApi } from "../../scripts/lib/db-api.mjs";
import { handleDavApi } from "../../scripts/lib/dav-api.mjs";
import { startMockMysql, defaultHandler } from "./mock-mysql.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
let PORT = Number(process.env.E2E_PORT || 8123);
let CDP_PORT = Number(process.env.E2E_CDP || 9231);
let BASE = `http://127.0.0.1:${PORT}`;
let MOCK_DB_PORT = 0;
const OUT_DIR = path.join(ROOT, "docs", "e2e");
const PROFILE = path.join(os.tmpdir(), `nexusboard-e2e-${process.pid}`);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const pad = (s, n) => String(s).padEnd(n, " ");

/* ---------- 选择性运行（只给调试用，不产出交付物） ----------
   全量 137 条一份跑完要好几分钟，改一条用例时没必要等。三种用法：
     node src/tests/e2e-run.mjs --list                 列出编号与标题，不启动浏览器
     node src/tests/e2e-run.mjs --only "TC-E13*,TC-E18" 只跑匹配项
     node src/tests/e2e-run.mjs --from TC-E63          从该条跑到末尾
   E01–E05（登录与种子）永远作为前置跑：跳过它们，后面的用例都建在空状态上，
   失败原因会是「状态没建起来」而不是用例本身的问题。选择性运行不写
   docs/e2e-results.json、不落截图——那份报告是 check 第 10 项判断「用例是否存在」
   的依据，被一份残缺结果覆盖，闸门会集体报错。 */
const argv = process.argv.slice(2);
function flagValue(name) {
  const at = argv.indexOf(`--${name}`);
  if (at >= 0 && argv[at + 1] && !argv[at + 1].startsWith("--")) return argv[at + 1];
  const eq = argv.find((a) => a.startsWith(`--${name}=`));
  return eq ? eq.slice(name.length + 3) : "";
}
const ONLY = flagValue("only");
const FROM = flagValue("from");
const FILTERED = Boolean(ONLY || FROM);
const PRELUDE = ["TC-E01", "TC-E02", "TC-E03", "TC-E04", "TC-E05"];
const idNumber = (id) => Number(String(id).replace(/\D/g, ""));

function selected(id) {
  if (!FILTERED) return true;
  if (PRELUDE.includes(id)) return true;
  if (ONLY) {
    return ONLY.split(",").map((s) => s.trim()).filter(Boolean).some((p) => {
      const re = `^${p.replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*")}$`;
      return new RegExp(re).test(id);
    });
  }
  return idNumber(id) >= idNumber(FROM);
}

if (argv.includes("--list")) {
  const src = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
  const list = [...src.matchAll(/await step\("(TC-E\d+)", "([^"]+)"/g)];
  for (const m of list) console.log(`${pad(m[1], 8)} ${m[2]}`);
  console.log(`\n共 ${list.length} 条。--only "TC-E13*,TC-E18" 只跑匹配项（仍带 E01–E05 前置）；--from TC-E63 从该条跑到末尾。`);
  process.exit(0);
}

/* ---------- 静态服务 ---------- */
const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
};

function startServer() {
  const server = http.createServer((req, res) => {
    // 数据库接口与正式服务共用同一套 handler：e2e 验的是真实链路，不是 mock 的 UI
    const parsed = new URL(req.url, BASE);
    if (parsed.pathname.startsWith("/__nexusboard/dav/")) {
      handleDavApi(req, res, parsed).then((handled) => {
        if (!handled) res.writeHead(404).end("not handled");
      }).catch((err) => res.writeHead(500).end(String(err)));
      return;
    }
    if (parsed.pathname.startsWith("/__nexusboard/db/")) {
      handleDbApi(req, res, parsed).then((handled) => {
        if (!handled) res.writeHead(404).end("not handled");
      }).catch((err) => {
        res.writeHead(500).end(String(err));
      });
      return;
    }
    let rel;
    try {
      rel = decodeURIComponent(new URL(req.url, BASE).pathname);
    } catch {
      res.writeHead(400).end("bad url");
      return;
    }
    if (rel === "/") rel = "/index.html";
    const file = path.resolve(ROOT, "." + rel);
    if (!file.startsWith(ROOT)) {
      res.writeHead(403).end("forbidden");
      return;
    }
    fs.readFile(file, (err, data) => {
      if (err) {
        res.writeHead(404).end("not found");
        return;
      }
      res.writeHead(200, { "Content-Type": MIME[path.extname(file)] || "application/octet-stream" });
      res.end(data);
    });
  });
  // 上一次异常退出可能留下监听进程，默认从 8123 向后找空端口；显式 E2E_PORT 时严格失败
  return new Promise((resolve, reject) => {
    const first = PORT;
    const tryListen = (port, attempt) => {
      const onError = (err) => {
        if (err.code === "EADDRINUSE" && !process.env.E2E_PORT && attempt < 8) {
          tryListen(port + 1, attempt + 1);
          return;
        }
        reject(err);
      };
      server.once("error", onError);
      server.listen(port, "127.0.0.1", () => {
        server.removeListener("error", onError);
        if (port !== first) console.log(`[INFO] 静态端口 ${first} 被占用，改用 ${port}`);
        PORT = port;
        BASE = `http://127.0.0.1:${port}`;
        resolve(server);
      });
    };
    tryListen(PORT, 0);
  });
}

async function waitFor(fn, timeout = 10000, label = "condition") {
  const until = Date.now() + timeout;
  while (Date.now() < until) {
    try {
      if (await fn()) return true;
    } catch {
      /* 页面尚未就绪 */
    }
    await sleep(120);
  }
  throw new Error(`等待超时：${label}`);
}

/* ---------- 浏览器与 CDP ---------- */
function findBrowser() {
  const candidates = [
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
    "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
    "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  ];
  return candidates.find((p) => fs.existsSync(p)) || null;
}

async function startBrowser(exe) {
  // 端口若已有实例在监听，测试会误连到别人的浏览器与旧数据；默认自动向后找一个空端口，
  // 显式指定 E2E_CDP 时才严格失败，避免一次漏杀浏览器就让后续所有轮次跑不起来
  const busy = async (port) => {
    try {
      const probe = await fetch(`http://127.0.0.1:${port}/json/version`, { signal: AbortSignal.timeout(700) });
      return probe.ok;
    } catch { return false; }
  };
  if (await busy(CDP_PORT)) {
    if (process.env.E2E_CDP) throw new Error(`调试端口 ${CDP_PORT} 已被占用：请关闭其他浏览器实例，或换一个 E2E_CDP`);
    const base = CDP_PORT;
    let picked = 0;
    for (let i = 1; i <= 8; i += 1) {
      if (!(await busy(base + i))) { picked = base + i; break; }
    }
    if (!picked) throw new Error(`${base}～${base + 8} 端口均被占用，请关闭残留浏览器后重试`);
    console.log(`[INFO] 调试端口 ${base} 被占用，改用 ${picked}`);
    CDP_PORT = picked;
  }

  const child = spawn(exe, [
    "--headless=new", "--disable-gpu", "--no-sandbox", "--hide-scrollbars",
    `--remote-debugging-port=${CDP_PORT}`, `--user-data-dir=${PROFILE}`,
    "--window-size=1440,900", "about:blank",
  ], { stdio: "ignore" });

  await waitFor(async () => {
    try {
      const r = await fetch(`http://127.0.0.1:${CDP_PORT}/json/list`);
      const list = await r.json();
      return list.some((t) => t.type === "page");
    } catch {
      return false;
    }
  }, 15000, "浏览器调试端口");

  const targets = await (await fetch(`http://127.0.0.1:${CDP_PORT}/json/list`)).json();
  const page = targets.find((t) => t.type === "page");
  return { child, page };
}

class CDP {
  constructor(ws) {
    this.ws = ws;
    this.seq = 0;
    this.pending = new Map();
    this.dialogs = [];
    this.consoleErrors = [];
    // 原生 prompt / confirm 的应答策略：用例可在触发前改写，用于验证「取消」分支
    this.dialogReply = { accept: true, promptText: "" };
    ws.onmessage = (event) => {
      const msg = JSON.parse(event.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(JSON.stringify(msg.error)));
        else resolve(msg.result);
        return;
      }
      if (msg.method === "Page.javascriptDialogOpening") {
        this.dialogs.push(msg.params.message);
        this.send("Page.handleJavaScriptDialog", {
          accept: this.dialogReply.accept,
          promptText: this.dialogReply.promptText,
        }).catch(() => {});
      }
      if (msg.method === "Runtime.exceptionThrown") {
        const d = msg.params.exceptionDetails;
        this.consoleErrors.push(d.exception?.description || d.text || "unknown exception");
      }
      if (msg.method === "Runtime.consoleAPICalled" && msg.params.type === "error") {
        this.consoleErrors.push(msg.params.args.map((a) => a.value || a.description).join(" "));
      }
    };
  }

  static async connect(url) {
    const ws = new WebSocket(url);
    await new Promise((resolve, reject) => {
      ws.onopen = resolve;
      ws.onerror = reject;
    });
    return new CDP(ws);
  }

  send(method, params = {}) {
    const id = ++this.seq;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
      setTimeout(() => {
        if (this.pending.has(id)) {
          this.pending.delete(id);
          reject(new Error(`CDP 超时：${method}`));
        }
      }, 20000);
    });
  }

  async eval(expression) {
    const r = await this.send("Runtime.evaluate", {
      expression,
      returnByValue: true,
      awaitPromise: true,
    });
    if (r.exceptionDetails) {
      throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    }
    return r.result.value;
  }

  async shot(name) {
    if (FILTERED) return;      // 选择性运行不落截图：只跑几条时截图是残缺的，会误导评审
    // 清掉测试过程中堆叠的 Toast，避免遮挡被截取的区域
    await this.eval(`document.getElementById('toastBox')?.replaceChildren()`).catch(() => {});
    await sleep(120);
    const r = await this.send("Page.captureScreenshot", {
      format: "png",
      captureBeyondViewport: false,
    });
    await fsp.writeFile(path.join(OUT_DIR, name), Buffer.from(r.data, "base64"));
  }

  close() {
    this.ws.close();
  }
}

/* headless 模式下 Edge 会用新进程接管，spawn 出来的启动器会先退出，
 * 所以按 child.pid 杀不到真正的浏览器：改为按调试端口反查 PID 再结束进程树 */
function killBrowserTree(child) {
  try {
    if (process.platform === "win32") {
      const out = spawnSync("netstat", ["-ano"], { encoding: "utf8" }).stdout || "";
      const pids = new Set();
      for (const line of out.split(/\r?\n/)) {
        if (!line.includes(`:${CDP_PORT} `) || !/LISTENING/i.test(line)) continue;
        const pid = line.trim().split(/\s+/).pop();
        if (/^\d+$/.test(pid) && pid !== "0") pids.add(pid);
      }
      for (const pid of pids) spawnSync("taskkill", ["/pid", pid, "/T", "/F"], { stdio: "ignore" });
      if (pids.size) console.log(`[INFO] 已结束无头浏览器进程 ${[...pids].join(",")}`);
    }
    if (child && child.pid) child.kill("SIGKILL");
  } catch {
    try { child && child.kill(); } catch { /* 已退出 */ }
  }
}

/* ---------- 断言与用例框架 ---------- */
function ok(condition, message) {
  if (!condition) throw new Error(message);
}

const results = [];
let skipped = 0;
let mockDbHandle = null;
function mockDbQueriesCount() {
  return mockDbHandle ? mockDbHandle.queries.length : -1;
}
async function step(id, title, fn) {
  if (!selected(id)) {
    skipped += 1;
    return;
  }
  const started = Date.now();
  try {
    const detail = await fn();
    results.push({ id, title, status: "PASS", ms: Date.now() - started, detail: detail || "" });
    console.log(`[PASS] ${pad(id, 8)} ${title}${detail ? " — " + detail : ""}`);
  } catch (err) {
    results.push({ id, title, status: "FAIL", ms: Date.now() - started, detail: String(err.message || err) });
    console.log(`[FAIL] ${pad(id, 8)} ${title} — ${err.message || err}`);
  }
}

function stored() {
  return `(JSON.parse(localStorage.getItem('nexusboard.v1') || '{}'))`;
}


/* ---------- 导入用例夹具：运行时生成 OOXML，不把二进制提交进仓库 ---------- */
const CRC_TABLE = (() => {
  const table = new Int32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c;
  }
  return table;
})();

function crc32(buf) {
  let c = 0 ^ -1;
  for (const byte of buf) c = (c >>> 8) ^ CRC_TABLE[(c ^ byte) & 0xff];
  return (c ^ -1) >>> 0;
}

/** 只写直存条目：解析器对 method 0 / 8 都支持，夹具没必要压缩 */
function zipStore(entries) {
  const locals = [];
  const centrals = [];
  let offset = 0;
  for (const entry of entries) {
    const name = Buffer.from(entry.name, "utf8");
    const raw = Buffer.isBuffer(entry.data) ? entry.data : Buffer.from(entry.data, "utf8");
    const crc = crc32(raw);
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(0, 8);
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(raw.length, 18);
    local.writeUInt32LE(raw.length, 22);
    local.writeUInt16LE(name.length, 26);
    locals.push(local, name, raw);

    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(20, 4);
    central.writeUInt16LE(20, 6);
    central.writeUInt32LE(crc, 16);
    central.writeUInt32LE(raw.length, 20);
    central.writeUInt32LE(raw.length, 24);
    central.writeUInt16LE(name.length, 28);
    central.writeUInt32LE(offset, 42);
    centrals.push(central, name);
    offset += local.length + name.length + raw.length;
  }
  const cd = Buffer.concat(centrals);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(entries.length, 8);
  eocd.writeUInt16LE(entries.length, 10);
  eocd.writeUInt32LE(cd.length, 12);
  eocd.writeUInt32LE(offset, 16);
  return Buffer.concat([...locals, cd, eocd]);
}

function makeDocxFixture() {
  const doc = `<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>
<w:p><w:pPr><w:pStyle w:val="Title"/></w:pPr><w:r><w:t>E2E 官网改版</w:t></w:r></w:p>
<w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr><w:r><w:t>需求分析</w:t></w:r></w:p>
<w:p><w:pPr><w:numPr><w:numId w:val="1"/></w:numPr></w:pPr><w:r><w:t>整理需求清单 3天 @张三</w:t></w:r></w:p>
<w:p><w:pPr><w:numPr><w:numId w:val="1"/></w:numPr></w:pPr><w:r><w:t>用户访谈</w:t></w:r></w:p>
<w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr><w:r><w:t>上线准备</w:t></w:r></w:p>
<w:p><w:pPr><w:numPr><w:numId w:val="1"/></w:numPr></w:pPr><w:r><w:t>灰度发布 2天</w:t></w:r></w:p>
</w:body></w:document>`;
  return zipStore([
    { name: "[Content_Types].xml", data: "<Types/>" },
    { name: "word/document.xml", data: doc },
    { name: "docProps/core.xml", data: "<cp:coreProperties><dc:title>E2E 官网改版</dc:title></cp:coreProperties>" },
  ]);
}

function makeXlsxFixture() {
  const shared = `<sst><si><t>任务</t></si><si><t>负责人</t></si><si><t>工时</t></si><si><t>状态</t></si>
<si><t>登录页改版</t></si><si><t>李雷</t></si><si><t>接口联调</t></si><si><t>已完成</t></si><si><t>进行中</t></si></sst>`;
  const sheet = `<worksheet><sheetData>
<row r="1"><c r="A1" t="s"><v>0</v></c><c r="B1" t="s"><v>1</v></c><c r="C1" t="s"><v>2</v></c><c r="D1" t="s"><v>3</v></c></row>
<row r="2"><c r="A2" t="s"><v>4</v></c><c r="B2" t="s"><v>5</v></c><c r="C2"><v>8</v></c><c r="D2" t="s"><v>8</v></c></row>
<row r="3"><c r="A3" t="s"><v>6</v></c><c r="C3"><v>6</v></c><c r="D3" t="s"><v>7</v></c></row>
</sheetData></worksheet>`;
  return zipStore([
    { name: "xl/workbook.xml", data: `<workbook><sheets><sheet name="迭代计划" r:id="rId1"/></sheets></workbook>` },
    { name: "xl/_rels/workbook.xml.rels", data: `<Relationships><Relationship Id="rId1" Target="worksheets/sheet1.xml"/></Relationships>` },
    { name: "xl/sharedStrings.xml", data: shared },
    { name: "xl/worksheets/sheet1.xml", data: sheet },
  ]);
}

function makePptxFixture() {
  const wrap = (body) => `<p:sld xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><p:cSld><p:spTree>${body}</p:spTree></p:cSld></p:sld>`;
  const title = (text) => `<p:sp><p:nvSpPr><p:nvPr><p:ph type="title"/></p:nvPr></p:nvSpPr><p:txBody><a:p><a:r><a:t>${text}</a:t></a:r></a:p></p:txBody></p:sp>`;
  const body = (lines) => `<p:sp><p:txBody>${lines.map((line) => `<a:p><a:r><a:t>${line}</a:t></a:r></a:p>`).join("")}</p:txBody></p:sp>`;
  return zipStore([
    { name: "ppt/presentation.xml", data: "<presentation/>" },
    { name: "ppt/slides/slide1.xml", data: wrap(title("需求评审") + body(["梳理验收标准", "确认范围边界"])) },
    { name: "ppt/slides/slide2.xml", data: wrap(title("开发排期") + body(["排期评审会 2天"])) },
  ]);
}

/** 进入导入视图的第一步：清草稿 + 重新加载，确保上一次的文件不会残留 */
async function openImport(ev, cdp) {
  await ev(`localStorage.removeItem('nexusboard.importdraft.v1')`);
  await cdp.send("Page.reload", { ignoreCache: false });
  await waitFor(async () => (await ev(`document.querySelectorAll('#projectList li').length`)) > 0, 10000, "刷新后启动");
  await ev(`document.querySelector('[data-view="import"]').click()`);
  await sleep(220);
}

/** 用 DataTransfer 伪造一次真实选择文件，走与用户完全相同的路径 */
async function pickImportFile(ev, name, buffer) {
  const b64 = buffer.toString("base64");
  await ev(`(async () => {
    const bin = atob(${JSON.stringify(b64)});
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
    const dt = new DataTransfer();
    dt.items.add(new File([bytes], ${JSON.stringify(name)}));
    const input = document.getElementById('importPlanFile');
    input.files = dt.files;
    input.dispatchEvent(new Event('change', { bubbles: true }));
    return 1;
  })()`);
}

/* ---------- 主流程 ---------- */
async function main() {
  await fsp.mkdir(OUT_DIR, { recursive: true });
  const server = await startServer();
  // TC-E70 需要一张「行数够翻页」的结果集：只在 SQL 带 nb_pager_test 标记时
  // 返回 25 行，其余查询全走默认 handler，前面的建库 / 试连用例不受影响。
  const mockDb = await startMockMysql({
    handleQuery: (sql, state) => {
      if (/nb_pager_test/i.test(sql)) {
        return {
          resultset: {
            columns: [
              { name: "code" }, { name: "priority" }, { name: "is_overdue", type: 1 },
              { name: "is_done", type: 1 }, { name: "title" },
            ],
            rows: Array.from({ length: 25 }, (_, i) => [
              `NB-${i + 1}`,
              ["urgent", "high", "medium", "low"][i % 4],
              i % 3 === 0 ? 1 : 0,
              i % 5 === 0 ? 1 : 0,
              `任务${i + 1}`,
            ]),
          },
        };
      }
      return defaultHandler(sql, state);
    },
  });
  mockDbHandle = mockDb;
  MOCK_DB_PORT = mockDb.port;
  const exe = findBrowser();
  if (!exe) throw new Error("未找到 Edge 或 Chrome 浏览器可执行文件");
  const { child, page } = await startBrowser(exe);
  const cdp = await CDP.connect(page.webSocketDebuggerUrl);
  await cdp.send("Page.enable");
  await cdp.send("Runtime.enable");

  const ev = (expr) => cdp.eval(expr);
  const boot = async () => {
    await cdp.send("Page.navigate", { url: `${BASE}/index.html` });
    await waitFor(async () => (await ev(`document.querySelectorAll('#projectList li').length`)) > 0, 10000, "应用初始化");
  };

  try {
    await boot();
    await sleep(300);

    await step("TC-E01", "未登录时显示登录覆盖层", async () => {
      const hidden = await ev(`document.getElementById('authOverlay').hidden`);
      ok(hidden === false, "登录层应可见");
      await cdp.shot("01-login.png");
      return "登录层正常显示";
    });

    await step("TC-E02", "弱密码被规则拦截", async () => {
      await ev(`(()=>{const g=id=>document.getElementById(id);g('loginUser').value='admin';g('loginPass').value='abc';g('authForm').dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));return 1})()`);
      const err = await ev(`document.getElementById('authError').textContent`);
      ok(err.includes("8"), `应提示密码至少 8 位，实际：${err}`);
      return err;
    });

    await step("TC-E03", "错误密码被拒绝", async () => {
      await ev(`(()=>{const g=id=>document.getElementById(id);g('loginPass').value='wrongpass1';g('authForm').dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));return 1})()`);
      await sleep(300);
      const err = await ev(`document.getElementById('authError').textContent`);
      ok(err.includes("密码错误"), `应提示密码错误，实际：${err}`);
      ok((await ev(`document.getElementById('authOverlay').hidden`)) === false, "登录层应保持打开");
      return err;
    });

    await step("TC-E04", "演示账号登录成功并写入会话", async () => {
      await ev(`(()=>{const g=id=>document.getElementById(id);g('loginPass').value='Nexus@2026';g('authForm').dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));return 1})()`);
      await sleep(400);
      const d = JSON.parse(await ev(`JSON.stringify({hidden:document.getElementById('authOverlay').hidden,user:document.getElementById('currentUser').textContent,session:localStorage.getItem('nexusboard.session.v1')})`));
      ok(d.hidden === true && d.user === "admin" && JSON.parse(d.session).username === "admin", JSON.stringify(d));
      return "会话写入，用户卡片显示 admin";
    });

    await step("TC-E05", "种子数据与看板渲染", async () => {
      const d = JSON.parse(await ev(`JSON.stringify({projects:document.querySelectorAll('#projectList li').length,cols:document.querySelectorAll('#board .column').length,cards:document.querySelectorAll('#board .card').length,count:document.getElementById('taskCount').textContent})`));
      ok(d.projects >= 2 && d.cols >= 3 && d.cards > 0, JSON.stringify(d));
      await cdp.shot("02-board.png");
      return `${d.projects} 项目 / ${d.cols} 列 / ${d.cards} 卡片`;
    });

    await step("TC-E06", "新建任务并落库", async () => {
      await ev(`document.getElementById('btnNewTask').click()`);
      await ev(`(()=>{const g=id=>document.getElementById(id);g('fTitle').value='E2E自动化任务';g('fDesc').value='端到端测试创建';g('fPriority').value='high';g('fTags').value='e2e,自动';g('fEstimate').value='3';g('fSubtasks').value='[ ] 步骤一\\n[x] 步骤二';g('taskForm').dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));return 1})()`);
      await sleep(250);
      const visible = await ev(`[...document.querySelectorAll('#board .card .card-title')].some(e=>e.textContent==='E2E自动化任务')`);
      const task = JSON.parse(await ev(`JSON.stringify(${stored()}.tasks.find(t=>t.title==='E2E自动化任务')||null)`));
      ok(visible && task && task.priority === "high" && task.tags.length === 2 && task.subtasks.length === 2, JSON.stringify(task));
      return `卡片出现，字段完整（${task.tags.length} 标签 / ${task.subtasks.length} 子任务）`;
    });

    await step("TC-E07", "编辑换列与完成状态联动", async () => {
      const doneCol = await ev(`(()=>{const card=[...document.querySelectorAll('#board .card')].find(c=>c.querySelector('.card-title').textContent==='E2E自动化任务');card.click();const g=id=>document.getElementById(id);const opt=[...g('fColumn').options].find(o=>/完成|done/i.test(o.textContent));g('fColumn').value=opt.value;g('taskForm').dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));return opt.textContent})()`);
      await sleep(220);
      let t = JSON.parse(await ev(`JSON.stringify(${stored()}.tasks.find(t=>t.title==='E2E自动化任务'))`));
      ok(t.completedAt > 0, "换到完成列后应写入 completedAt");
      await ev(`(()=>{const card=[...document.querySelectorAll('#board .card')].find(c=>c.querySelector('.card-title').textContent==='E2E自动化任务');card.click();const g=id=>document.getElementById(id);const opt=[...g('fColumn').options].find(o=>o.textContent==='待办');g('fColumn').value=opt.value;g('taskForm').dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));return 1})()`);
      await sleep(220);
      t = JSON.parse(await ev(`JSON.stringify(${stored()}.tasks.find(t=>t.title==='E2E自动化任务'))`));
      ok(t.completedAt === null, "移出完成列后应清空 completedAt");
      return `换入「${doneCol}」写入时间，移出后清空`;
    });

    await step("TC-E08", "搜索与优先级筛选", async () => {
      await ev(`(()=>{const s=document.getElementById('searchInput');s.value='E2E自动化任务';s.dispatchEvent(new Event('input',{bubbles:true}));return 1})()`);
      const titles = JSON.parse(await ev(`JSON.stringify([...document.querySelectorAll('#board .card .card-title')].map(e=>e.textContent))`));
      ok(titles.length === 1 && titles[0] === "E2E自动化任务", JSON.stringify(titles));
      await ev(`(()=>{const s=document.getElementById('searchInput');s.value='';s.dispatchEvent(new Event('input',{bubbles:true}));const p=document.getElementById('filterPriority');p.value='high';p.dispatchEvent(new Event('change',{bubbles:true}));return 1})()`);
      const priors = JSON.parse(await ev(`JSON.stringify([...document.querySelectorAll('#board .card')].map(e=>e.dataset.priority))`));
      ok(priors.length > 0 && priors.every((p) => p === "high"), JSON.stringify(priors));
      await ev(`(()=>{const p=document.getElementById('filterPriority');p.value='';p.dispatchEvent(new Event('change',{bubbles:true}));return 1})()`);
      return `搜索命中 1 条，高优筛选 ${priors.length} 条`;
    });

    await step("TC-E09", "八视图切换与非法 hash 回退", async () => {
      for (const v of ["dashboard", "timeline", "gantt", "list", "calendar", "team", "archive", "board"]) {
        await ev(`document.querySelector('.nav-item[data-view="${v}"]').click()`);
        const cur = await ev(`document.getElementById('viewTitle').textContent`);
        ok(cur.length > 0 && (await ev(`document.getElementById('view-${v}').hidden`)) === false, `${v} 视图未显示`);
        // 同屏只允许一个视图可见，否则会出现互相压住的布局
        const visible = await ev(`[...document.querySelectorAll('.view')].filter(el => !el.hidden).length`);
        ok(visible === 1, `切到 ${v} 后可见视图数为 ${visible}`);
      }
      await ev(`(()=>{history.replaceState(null,'','#bogus');window.dispatchEvent(new HashChangeEvent('hashchange'));return 1})()`);
      await sleep(150);
      ok((await ev(`document.getElementById('viewTitle').textContent`)) === "看板视图", "非法 hash 未回退看板");
      return "八个视图均正常，同屏仅一个可见，非法 hash 回退看板";
    });

    await step("TC-E10", "仪表盘七张画布实际绘制", async () => {
      await ev(`document.querySelector('.nav-item[data-view="dashboard"]').click()`);
      await sleep(450);
      const charts = JSON.parse(await ev(`JSON.stringify(['chartStatus','chartPriority','chartTrend','chartAssignee','chartCompletion','chartFlow','chartHeatmap'].map(id=>{const c=document.getElementById(id);const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=3;i<d.length;i+=4){if(d[i]>0)n++;}return {id,pixels:n};}))`));
      const blank = charts.filter((c) => c.pixels === 0).map((c) => c.id);
      ok(blank.length === 0, `空白画布：${blank.join(",")}`);
      const stats = JSON.parse(await ev(`JSON.stringify(['statTotal','statDone','statActive','statOverdue'].map(id=>document.getElementById(id).textContent))`));
      ok(stats.every((s) => s !== ""), "统计卡为空");
      await cdp.shot("03-dashboard-top.png");
      await ev(`document.getElementById('view-dashboard').scrollTop=document.getElementById('view-dashboard').scrollHeight`);
      await sleep(200);
      await cdp.shot("04-dashboard-analysis.png");
      await ev(`document.querySelector('.nav-item[data-view="board"]').click()`);
      return `7 张画布均有像素，统计卡 ${stats.join("/")}`;
    });

    await step("TC-E11", "主题切换与刷新持久化", async () => {
      const before = await ev(`document.documentElement.dataset.theme`);
      await ev(`document.getElementById('btnTheme').click()`);
      const after = await ev(`document.documentElement.dataset.theme`);
      const saved = await ev(`JSON.parse(localStorage.getItem('nexusboard.v1')).theme`);
      ok(after !== before && saved === after, `${before} -> ${after}, stored=${saved}`);
      await boot();
      ok((await ev(`document.documentElement.dataset.theme`)) === after, "刷新后主题未保持");
      await ev(`document.getElementById('btnTheme').click()`);
      return `${before} → ${after}，刷新后保持`;
    });

    await step("TC-E12", "归档与恢复任务", async () => {
      await ev(`(()=>{const card=[...document.querySelectorAll('#board .card')].find(c=>c.querySelector('.card-title').textContent==='E2E自动化任务');card.click();document.getElementById('btnArchiveTask').click();return 1})()`);
      await sleep(220);
      await ev(`document.querySelector('.nav-item[data-view="archive"]').click()`);
      await sleep(150);
      const inArchive = await ev(`[...document.querySelectorAll('#archiveList .title')].some(e=>e.textContent==='E2E自动化任务')`);
      ok(inArchive, "归档视图未出现该任务");
      await ev(`(()=>{const b=[...document.querySelectorAll('#archiveList [data-restore]')].find(b=>b.closest('.archive-item').querySelector('.title').textContent==='E2E自动化任务');b.click();return 1})()`);
      await sleep(150);
      await ev(`document.querySelector('.nav-item[data-view="board"]').click()`);
      const back = await ev(`[...document.querySelectorAll('#board .card .card-title')].some(e=>e.textContent==='E2E自动化任务')`);
      ok(back, "恢复后看板未出现该任务");
      return "归档 → 恢复闭环正常";
    });

    await step("TC-E13", "损坏 JSON 导入不破坏现有数据", async () => {
      const before = await ev(`localStorage.getItem('nexusboard.v1')`);
      await ev(`(()=>{const i=document.getElementById('importFile');const dt=new DataTransfer();dt.items.add(new File(['{bad json'],'bad.json',{type:'application/json'}));i.files=dt.files;i.dispatchEvent(new Event('change',{bubbles:true}));return 1})()`);
      await sleep(350);
      const after = await ev(`localStorage.getItem('nexusboard.v1')`);
      const msg = await ev(`document.getElementById('toastBox').textContent`);
      ok(before === after, "损坏 JSON 导入改变了业务数据");
      ok(msg.includes("导入失败"), `未提示导入失败：${msg}`);
      return "数据保持不变，提示导入失败";
    });

    await step("TC-E14", "用户输入 XSS 转义", async () => {
      const payload = `<img src=x onerror=alert(1)>`;
      await ev(`document.getElementById('btnNewTask').click()`);
      await ev(`(()=>{const g=id=>document.getElementById(id);g('fTitle').value=${JSON.stringify(payload)};g('taskForm').dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));return 1})()`);
      await sleep(250);
      const imgs = await ev(`document.querySelectorAll('#board img').length`);
      const text = await ev(`[...document.querySelectorAll('#board .card-title')].map(e=>e.textContent).find(t=>t.includes('img'))`);
      ok(imgs === 0 && text === payload, `转义失败：imgs=${imgs}, text=${text}`);
      return "危险标签未生成 DOM，文本按原文转义显示";
    });

    await step("TC-E15", "拖拽到完成列落库并联动完成时间", async () => {
      const r = await ev(`(()=>{const card=[...document.querySelectorAll('#board .card')].find(c=>c.querySelector('.card-title').textContent==='E2E自动化任务');const col=[...document.querySelectorAll('#board .column')].find(c=>/完成|done/i.test(c.querySelector('.column-head h3').textContent));const dt=new DataTransfer();card.dispatchEvent(new DragEvent('dragstart',{bubbles:true,cancelable:true,dataTransfer:dt}));col.dispatchEvent(new DragEvent('dragover',{bubbles:true,cancelable:true,dataTransfer:dt,clientY:col.getBoundingClientRect().bottom-6}));col.dispatchEvent(new DragEvent('drop',{bubbles:true,cancelable:true,dataTransfer:dt,clientY:col.getBoundingClientRect().bottom-6}));card.dispatchEvent(new DragEvent('dragend',{bubbles:true,dataTransfer:dt}));return 1})()`);
      await sleep(300);
      const t = JSON.parse(await ev(`JSON.stringify(${stored()}.tasks.find(t=>t.title==='E2E自动化任务'))`));
      const doneCol = JSON.parse(await ev(`JSON.stringify(${stored()}.columns.find(c=>c.id==='${t.columnId}'))`));
      ok(/完成|done/i.test(doneCol.name) && t.completedAt > 0 && typeof t.order === "number", JSON.stringify({ r, col: doneCol.name, completedAt: t.completedAt, order: t.order }));
      return `落入「${doneCol.name}」，completedAt 与 order 已落库`;
    });

    await step("TC-E16", "快捷键聚焦搜索 / 新建 / Esc 关闭弹窗", async () => {
      await ev(`(()=>{document.activeElement.blur?.();document.dispatchEvent(new KeyboardEvent('keydown',{key:'/',bubbles:true}));return 1})()`);
      ok((await ev(`document.activeElement.id`)) === "searchInput", "/ 未聚焦搜索框");
      await ev(`(()=>{document.activeElement.blur();document.dispatchEvent(new KeyboardEvent('keydown',{key:'n',bubbles:true}));return 1})()`);
      ok((await ev(`document.getElementById('taskModal').open`)) === true, "N 未打开新建弹窗");
      await cdp.shot("05-task-modal.png");
      await ev(`document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}))`);
      await sleep(120);
      ok((await ev(`document.getElementById('taskModal').open`)) === false, "Esc 未关闭弹窗");
      return "/、N、Esc 均生效";
    });

    await step("TC-E19", "切换到 IndexedDB 数据源并持久化", async () => {
      await ev(`document.getElementById('btnDataSource').click()`);
      await sleep(300);
      ok((await ev(`document.getElementById('dataSourceModal').open`)) === true, "数据源面板未打开");
      ok((await ev(`document.querySelectorAll('.ds-type').length`)) === 6, "数据源类型数量不符（本地 / IndexedDB / REST / Supabase / Firebase / WebDAV）");
      await ev(`document.querySelector('.ds-type[data-ds="indexeddb"]').click()`);
      await sleep(200);
      await cdp.shot("06-datasource.png");
      await ev(`document.getElementById('dsPush').click()`);
      await sleep(900);
      const status = await ev(`document.getElementById('dsStatus').textContent`);
      ok(status.includes("已切换并上传"), `上传失败：${status}`);
      const cfg = JSON.parse(await ev(`localStorage.getItem('nexusboard.datasource.v1')`));
      ok(cfg.type === "indexeddb", `配置未写入：${JSON.stringify(cfg)}`);
      const idbCount = await ev(`(async()=>{const db=await new Promise((res,rej)=>{const q=indexedDB.open('nexusboard',1);q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error);});const v=await new Promise((res,rej)=>{const t=db.transaction('kv','readonly').objectStore('kv').get('state');t.onsuccess=()=>res(t.result);t.onerror=()=>rej(t.error);});return v&&v.projects?v.projects.length:0})()`);
      ok(idbCount > 0, `IndexedDB 无数据：${idbCount}`);
      await ev(`document.getElementById('dataSourceModal').close()`);
      await boot();
      await sleep(500);
      const badge = await ev(`document.getElementById('dsBadge').textContent`);
      ok(badge.includes("IndexedDB"), `刷新后徽标异常：${badge}`);
      const projectsAfter = await ev(`document.querySelectorAll('#projectList li').length`);
      ok(projectsAfter === idbCount, `刷新后项目数不一致：${projectsAfter} vs ${idbCount}`);
      await ev(`document.getElementById('btnDataSource').click()`);
      await sleep(200);
      await ev(`document.querySelector('.ds-type[data-ds="local"]').click()`);
      await sleep(150);
      await ev(`document.getElementById('dsPush').click()`);
      await sleep(700);
      ok((await ev(`document.getElementById('dsBadge').textContent`)).includes("浏览器本地"), "未切回本地");
      await ev(`document.getElementById('dataSourceModal').close()`);
      return "IndexedDB 上传、刷新载入、切回本地均正常";
    });

    await step("TC-E20", "REST 数据源连接、上传与载入", async () => {
      let store = null;
      const mock = http.createServer((req, res) => {
        res.setHeader("Access-Control-Allow-Origin", "*");
        res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization, Accept");
        res.setHeader("Access-Control-Allow-Methods", "GET, PUT, OPTIONS");
        if (req.method === "OPTIONS") { res.writeHead(204).end(); return; }
        if (req.method === "GET") {
          if (!store) { res.writeHead(404).end("{}"); return; }
          res.writeHead(200, { "Content-Type": "application/json" }).end(JSON.stringify(store));
          return;
        }
        if (req.method === "PUT") {
          let body = "";
          req.on("data", (c) => { body += c; });
          req.on("end", () => {
            try {
              store = JSON.parse(body);
              res.writeHead(200, { "Content-Type": "application/json" }).end('{"ok":true}');
            } catch {
              res.writeHead(400).end("bad json");
            }
          });
          return;
        }
        res.writeHead(405).end();
      });
      await new Promise((r) => mock.listen(0, "127.0.0.1", r));
      const base = `http://127.0.0.1:${mock.address().port}/state`;
      try {
        await ev(`document.getElementById('btnDataSource').click()`);
        await sleep(200);
        await ev(`document.querySelector('.ds-type[data-ds="rest"]').click()`);
        await sleep(150);
        await ev(`document.querySelector('#dsFields [data-field="baseUrl"]').value=${JSON.stringify(base)}`);
        await ev(`document.getElementById('dsTest').click()`);
        await sleep(700);
        ok((await ev(`document.getElementById('dsStatus').textContent`)).includes("连接成功"), "连接测试未通过");
        await ev(`document.getElementById('dsPush').click()`);
        await sleep(900);
        ok(store && store.state && store.state.projects && store.state.projects.length > 0, "REST 未收到数据");
        store.state.projects[0].name = "远端同步项目";
        await ev(`document.getElementById('dsPull').click()`);
        await sleep(600);
        await ev(`document.getElementById('dsPullConfirm').click()`);
        await sleep(900);
        const name = await ev(`document.querySelector('#projectList .project-name')?.textContent`);
        ok(name === "远端同步项目", `载入远端失败：${name}`);
        await ev(`document.querySelector('.ds-type[data-ds="local"]').click()`);
        await sleep(150);
        await ev(`document.getElementById('dsPush').click()`);
        await sleep(700);
        ok((await ev(`document.getElementById('dsBadge').textContent`)).includes("浏览器本地"), "未切回本地");
        await ev(`document.getElementById('dataSourceModal').close()`);
        return "REST 测试连接、上传、载入远端、切回本地均正常";
      } finally {
        mock.close();
      }
    });

    await step("TC-E21", "新建项目自动生成三列并切换", async () => {
      cdp.dialogReply = { accept: true, promptText: "  E2E新项目  " };
      await ev(`document.getElementById('btnAddProject').click()`);
      await sleep(300);
      const d = JSON.parse(await ev(`JSON.stringify((()=>{const s=JSON.parse(localStorage.getItem('nexusboard.v1'));const p=s.projects.find(x=>x.name==='E2E新项目');if(!p)return{none:1};return{name:p.name,cols:s.columns.filter(c=>c.projectId===p.id).map(c=>c.name),active:s.activeProjectId===p.id,board:[...document.querySelectorAll('#board .column-head h3')].map(h=>h.textContent)}})())`));
      ok(!d.none, "项目未创建");
      ok(d.name === "E2E新项目", `首尾空格未去除：${d.name}`);
      ok(d.cols.length === 3 && d.cols[0] === "待办" && d.cols[2] === "已完成", JSON.stringify(d.cols));
      ok(d.active === true, "未切换为当前项目");
      ok(d.board.length === 3, `看板列数不符：${d.board.length}`);
      return `三列 ${d.cols.join(" / ")}，已切换为当前项目`;
    });

    await step("TC-E22", "列的添加、重命名与删除确认", async () => {
      cdp.dialogReply = { accept: true, promptText: "验收列" };
      await ev(`document.getElementById('btnAddColumn').click()`);
      await sleep(250);
      let names = JSON.parse(await ev(`JSON.stringify([...document.querySelectorAll('#board .column-head h3')].map(h=>h.textContent))`));
      ok(names.length === 4 && names[3] === "验收列", `新列未追加到末尾：${JSON.stringify(names)}`);

      cdp.dialogReply = { accept: true, promptText: "验收列改名" };
      await ev(`[...document.querySelectorAll('#board .column')].find(c=>c.querySelector('h3').textContent==='验收列').querySelector('.col-rename').click()`);
      await sleep(250);
      names = JSON.parse(await ev(`JSON.stringify([...document.querySelectorAll('#board .column-head h3')].map(h=>h.textContent))`));
      ok(names.includes("验收列改名"), `重命名未生效：${JSON.stringify(names)}`);

      // 放一张卡进新列，验证删除列会连带删除列内任务
      await ev(`(()=>{const col=[...document.querySelectorAll('#board .column')].find(c=>c.querySelector('h3').textContent==='验收列改名');col.querySelector('.column-add-card').click();const g=id=>document.getElementById(id);g('fTitle').value='待删列的卡';g('taskForm').dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));return 1})()`);
      await sleep(250);
      cdp.dialogReply = { accept: true };
      await ev(`[...document.querySelectorAll('#board .column')].find(c=>c.querySelector('h3').textContent==='验收列改名').querySelector('.col-del').click()`);
      await sleep(350);
      const d = JSON.parse(await ev(`JSON.stringify((()=>{const s=JSON.parse(localStorage.getItem('nexusboard.v1'));return{cols:[...document.querySelectorAll('#board .column-head h3')].map(h=>h.textContent),left:s.tasks.filter(t=>t.title==='待删列的卡').length}})())`));
      ok(d.cols.length === 3 && !d.cols.includes("验收列改名"), `删除列未生效：${JSON.stringify(d.cols)}`);
      ok(d.left === 0, "列内任务未随列一并删除");
      ok(cdp.dialogs.some((m) => /删除列/.test(m)), "删除列缺少确认框");
      return "添加、改名、删除均生效，删除前有确认并连带清理任务";
    });

    await step("TC-E23", "取消确认不产生任何变更", async () => {
      // 上一个用例切换到了新项目，这里按任务归属项目切回去再操作
      await ev(`(()=>{const s=JSON.parse(localStorage.getItem('nexusboard.v1'));const t=s.tasks.find(x=>x.title==='E2E自动化任务');const li=document.querySelector('#projectList li[data-pid="'+t.projectId+'"]');if(li)li.click();return 1})()`);
      await sleep(250);
      cdp.dialogReply = { accept: false };
      await ev(`(()=>{const card=[...document.querySelectorAll('#board .card')].find(c=>c.querySelector('.card-title').textContent==='E2E自动化任务');card.click();document.getElementById('btnDeleteTask').click();return 1})()`);
      await sleep(350);
      const kept = await ev(`JSON.parse(localStorage.getItem('nexusboard.v1')).tasks.some(t=>t.title==='E2E自动化任务')`);
      ok(kept === true, "取消确认后任务不应被删除");

      cdp.dialogReply = { accept: true };
      await ev(`document.getElementById('btnDeleteTask').click()`);
      await sleep(350);
      const gone = await ev(`!JSON.parse(localStorage.getItem('nexusboard.v1')).tasks.some(t=>t.title==='E2E自动化任务')`);
      ok(gone === true, "确认后任务应被删除");
      return "取消保持不变，确认后删除生效";
    });

    await step("TC-E17", "退出登录清除会话", async () => {
      await ev(`document.getElementById('btnLogout').click()`);
      await sleep(150);
      const d = JSON.parse(await ev(`JSON.stringify({hidden:document.getElementById('authOverlay').hidden,user:document.getElementById('currentUser').textContent,session:localStorage.getItem('nexusboard.session.v1')})`));
      ok(d.hidden === false && d.user === "未登录" && d.session === null, JSON.stringify(d));
      return "会话清除，登录层重新显示";
    });

    await step("TC-E24", "旧版本账号库仍可登录", async () => {
      // 模拟跨版本账号库：algo 标记 sha256，哈希却来自已不可复原的旧实现
      await ev(`localStorage.setItem('nexusboard.accounts.v1', JSON.stringify([{username:'admin',salt:'nexusboard-demo-salt',algo:'sha256',hash:'deadbeefdeadbeef',demo:true,createdAt:1}])); null`);
      await cdp.send("Page.reload");
      await waitFor(async () => (await ev(`window.__nexusBoardReady === true`)) === true, 15000, "页面重新就绪");
      const repaired = await ev(`(JSON.parse(localStorage.getItem('nexusboard.accounts.v1'))[0] || {}).repairedAt || 0`);
      ok(repaired > 0, "存量哈希不可复现时应自动重建演示账号");
      await ev(`(()=>{const g=id=>document.getElementById(id);g('loginUser').value='admin';g('loginPass').value='Nexus@2026';g('authForm').dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));return 1})()`);
      await sleep(700);
      const d = JSON.parse(await ev(`JSON.stringify({hidden:document.getElementById('authOverlay').hidden,user:document.getElementById('currentUser').textContent,bootHidden:document.getElementById('bootHint').hidden})`));
      ok(d.hidden === true && d.user === "admin", JSON.stringify(d));
      ok(d.bootHidden === true, "正常启动时不应出现「脚本没有启动」提示");
      return "旧账号库自动重建，登录成功，且无启动兜底提示";
    });

    await step("TC-E25", "演示账号密码错误时提示可操作路径", async () => {
      await ev(`document.getElementById('btnLogout').click()`);
      await sleep(150);
      await ev(`(()=>{const g=id=>document.getElementById(id);g('loginUser').value='admin';g('loginPass').value='Nexus@2026x';g('authForm').dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));return 1})()`);
      await sleep(500);
      const d = JSON.parse(await ev(`JSON.stringify({err:document.getElementById('authError').textContent,hidden:document.getElementById('authOverlay').hidden})`));
      ok(d.hidden === false, "密码错误时不应进入应用");
      ok(d.err.includes("重置"), `提示应给出重置路径，实际：${d.err}`);
      return d.err;
    });

    await step("TC-E26", "任务编号自动生成且可按编号检索", async () => {
      // 上一个用例退出了登录，这里重新进入
      await ev(`(()=>{const g=id=>document.getElementById(id);g('loginUser').value='admin';g('loginPass').value='Nexus@2026';g('authForm').dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));return 1})()`);
      await waitFor(async () => (await ev(`document.getElementById('authOverlay').hidden`)) === true, 8000, "重新登录");

      const all = JSON.parse(await ev(`JSON.stringify((()=>{const s=JSON.parse(localStorage.getItem('nexusboard.v1'));return {codes:s.tasks.map(t=>t.code),seq:(s.meta||{}).seq||0};})())`));
      ok(all.codes.length > 0 && all.codes.every((c) => /^NB-\d+$/.test(c)), `存在未编号任务：${JSON.stringify(all.codes)}`);
      ok(new Set(all.codes).size === all.codes.length, "任务编号出现重复");
      ok(all.seq > 0, "编号计数器未持久化");

      const tid = await ev(`document.querySelector('#board .card').dataset.tid`);
      const code = await ev(`JSON.parse(localStorage.getItem('nexusboard.v1')).tasks.find(t=>t.id==='${tid}').code`);
      await ev(`(()=>{const s=document.getElementById('searchInput');s.value='${code}';s.dispatchEvent(new Event('input',{bubbles:true}));return 1})()`);
      // 编号之间存在子串关系（搜 NB-1 会命中 NB-10 / NB-17），这是模糊搜索的预期行为；
      // 因此断言「命中项都包含查询串」且「目标本身在结果里」，而不是「只命中 1 条」
      const shown = JSON.parse(await ev(`JSON.stringify([...document.querySelectorAll('#board .card .card-code')].map(n=>n.textContent.trim()))`));
      ok(shown.includes(code) && shown.every((c) => c.includes(code)), `按编号 ${code} 检索命中无关任务：${JSON.stringify(shown)}`);
      await ev(`(()=>{const s=document.getElementById('searchInput');s.value='';s.dispatchEvent(new Event('input',{bubbles:true}));return 1})()`);
      await sleep(200);
      const restored = await ev(`document.querySelectorAll('#board .card').length`);
      ok(restored > 1, `清空检索后卡片未恢复，实际 ${restored}`);
      return `${all.codes.length} 个编号唯一，按 ${code} 检索命中 ${shown.length} 条且编号一致`;
    });

    await step("TC-E27", "卡片上直接勾选子任务并落库", async () => {
      const info = JSON.parse(await ev(`JSON.stringify((()=>{
        const box=document.querySelector('#board .card .card-sub input:not(:checked)');
        if(!box) return null;
        const card=box.closest('.card');
        const idx=Number(box.dataset.sub);
        const tid=card.dataset.tid;
        box.click();
        return {tid,idx,checked:box.checked};
      })())`));
      ok(info !== null, "看板上没有可勾选的子任务");
      ok(info.checked === true, "勾选后复选框状态未变化");
      await sleep(200);
      const done = await ev(`JSON.parse(localStorage.getItem('nexusboard.v1')).tasks.find(t=>t.id==='${info.tid}').subtasks[${info.idx}].done`);
      ok(done === true, "子任务完成状态未写入 localStorage");
      return "勾选后立即落库，卡片进度同步";
    });

    await step("TC-E28", "多选批量移动到指定列", async () => {
      const picked = JSON.parse(await ev(`JSON.stringify((()=>{
        const cards=[...document.querySelectorAll('#board .card')].slice(0,2);
        cards.forEach(c=>c.querySelector('[data-select]').click());
        return {ids:cards.map(c=>c.dataset.tid),visible:!document.getElementById('batchBar').hidden,count:document.getElementById('batchCount').textContent};
      })())`));
      ok(picked.ids.length === 2 && picked.visible, "勾选后批量操作条未出现");
      ok(picked.count === "2", `批量条计数应为 2，实际 ${picked.count}`);

      const target = await ev(`document.getElementById('batchColumn').options[0].value`);
      await ev(`document.getElementById('batchMove').click()`);
      await sleep(300);
      const d = JSON.parse(await ev(`JSON.stringify((()=>{const s=JSON.parse(localStorage.getItem('nexusboard.v1'));return {cols:s.tasks.filter(t=>${JSON.stringify(picked.ids)}.includes(t.id)).map(t=>t.columnId),hidden:document.getElementById('batchBar').hidden};})())`));
      ok(d.cols.length === 2 && d.cols.every((c) => c === target), `批量移动未生效：${JSON.stringify(d.cols)}`);
      ok(d.hidden === true, "移动后批量操作条应自动收起");
      return "2 个任务批量移动到同一列，选择状态已清空";
    });

    await step("TC-E29", "列头设置 WIP 上限并显示 x/上限", async () => {
      const col = JSON.parse(await ev(`JSON.stringify((()=>{const c=document.querySelector('#board .column');return {cid:c.dataset.cid,name:c.querySelector('h3').textContent};})())`));
      cdp.dialogReply = { accept: true, promptText: "2" };
      await ev(`document.querySelector('#board .column .column-count').click()`);
      await sleep(300);
      const d = JSON.parse(await ev(`JSON.stringify((()=>{
        const s=JSON.parse(localStorage.getItem('nexusboard.v1'));
        const c=s.columns.find(x=>x.id==='${col.cid}');
        const el=document.querySelector('#board .column[data-cid="${col.cid}"] .column-count');
        return {wip:c.wip,text:el.textContent,attr:el.dataset.wip};
      })())`));
      ok(d.wip === 2 && d.attr === "2", `WIP 未落库：${JSON.stringify(d)}`);
      ok(/\/2$/.test(d.text.trim()), `列头应显示 n/2，实际 ${d.text}`);
      ok(cdp.dialogs.some((m) => /在制品上限/.test(m)), "设置 WIP 缺少输入框");
      cdp.dialogReply = { accept: true, promptText: "" };
      return `「${col.name}」上限 2，列头显示 ${d.text.trim()}`;
    });

    await step("TC-E30", "日历视图与团队视图渲染", async () => {
      await ev(`document.querySelector('.nav-item[data-view="calendar"]').click()`);
      await sleep(350);
      const cal = JSON.parse(await ev(`JSON.stringify({
        cells:document.querySelectorAll('#calGrid .cal-cell').length,
        chips:document.querySelectorAll('#calGrid .cal-chip').length,
        label:document.getElementById('calLabel').textContent,
        shown:!document.getElementById('view-calendar').hidden
      })`));
      ok(cal.shown && cal.cells > 0 && cal.cells % 7 === 0, `日历网格不完整：${JSON.stringify(cal)}`);
      await cdp.shot("05-calendar.png");

      await ev(`document.querySelector('.nav-item[data-view="team"]').click()`);
      await sleep(350);
      const team = JSON.parse(await ev(`JSON.stringify({
        cards:document.querySelectorAll('#teamGrid .member-card').length,
        tasks:document.querySelectorAll('#teamGrid .member-task').length,
        shown:!document.getElementById('view-team').hidden
      })`));
      ok(team.shown && team.cards >= 2, `团队视图成员卡片不足：${JSON.stringify(team)}`);
      await cdp.shot("06-team.png");
      await ev(`document.querySelector('.nav-item[data-view="board"]').click()`);
      return `${cal.label}：${cal.cells} 格 / ${cal.chips} 个截止任务；团队 ${team.cards} 人`;
    });

    await step("TC-E31", "命令面板检索任务并直达详情", async () => {
      await ev(`document.dispatchEvent(new KeyboardEvent('keydown',{key:'k',ctrlKey:true,bubbles:true}))`);
      await sleep(250);
      ok((await ev(`document.getElementById('paletteModal').open`)) === true, "Ctrl+K 未打开命令面板");

      await ev(`(()=>{const i=document.getElementById('paletteInput');i.value='响应式';i.dispatchEvent(new Event('input',{bubbles:true}));return 1})()`);
      await sleep(200);
      const n = await ev(`document.querySelectorAll('#paletteList .palette-item').length`);
      ok(n >= 1, "命令面板没有检索到匹配任务");
      await cdp.shot("07-palette.png");

      await ev(`document.getElementById('paletteInput').dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}))`);
      await sleep(350);
      const d = JSON.parse(await ev(`JSON.stringify({modal:document.getElementById('taskModal').open,title:document.getElementById('fTitle').value})`));
      ok(d.modal === true && /响应式/.test(d.title), `回车未打开目标任务：${JSON.stringify(d)}`);
      return `检索命中 ${n} 项，回车打开「${d.title}」`;
    });

    await step("TC-E32", "任务评论与字段变更动态", async () => {
      await ev(`(()=>{document.getElementById('fComment').value='E2E 评论：接口已联调';document.getElementById('btnAddComment').click();return 1})()`);
      await sleep(300);
      const c = JSON.parse(await ev(`JSON.stringify((()=>{
        const s=JSON.parse(localStorage.getItem('nexusboard.v1'));
        const t=s.tasks.find(x=>x.title==='响应式布局适配移动端');
        return {comments:t.comments.length,text:(t.comments[0]||{}).text,items:document.querySelectorAll('#threadList .thread-item').length,meta:document.getElementById('threadMeta').textContent};
      })())`));
      ok(c.comments === 1 && /联调/.test(c.text), `评论未落库：${JSON.stringify(c)}`);
      ok(c.items >= 1, "评论未出现在动态列表");

      await ev(`(()=>{const g=id=>document.getElementById(id);g('fPriority').value='urgent';g('taskForm').dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));return 1})()`);
      await sleep(300);
      const a = JSON.parse(await ev(`JSON.stringify((()=>{
        const s=JSON.parse(localStorage.getItem('nexusboard.v1'));
        const t=s.tasks.find(x=>x.title==='响应式布局适配移动端');
        return {priority:t.priority,act:(t.activity[0]||{}).text||''};
      })())`));
      ok(a.priority === "urgent" && /优先级/.test(a.act), `字段变更未写动态：${JSON.stringify(a)}`);
      return "评论写入并显示，改优先级后自动记录动态";
    });

    await step("TC-E33", "燃尽图与周期分布实际绘制", async () => {
      await ev(`document.querySelector('.nav-item[data-view="dashboard"]').click()`);
      await sleep(500);
      const charts = JSON.parse(await ev(`JSON.stringify(['chartBurndown','chartCycle'].map(id=>{const c=document.getElementById(id);const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=3;i<d.length;i+=4){if(d[i]>0)n++;}return {id,pixels:n};}))`));
      const blank = charts.filter((c) => c.pixels === 0).map((c) => c.id);
      ok(blank.length === 0, `空白画布：${blank.join(",")}`);
      const note = await ev(`document.getElementById('cycleNote').textContent`);
      ok(note && note.length > 0, "周期说明为空");
      await ev(`document.getElementById('view-dashboard').scrollTop=document.getElementById('view-dashboard').scrollHeight`);
      await sleep(250);
      await cdp.shot("08-dashboard-forecast.png");
      await ev(`document.querySelector('.nav-item[data-view="board"]').click()`);
      return `两张画布均有像素；${note}`;
    });

    await step("TC-E34", "循环依赖被拦截且不落库", async () => {
      // 取看板上真实渲染出来的两张卡（避免选到被筛选掉或已归档的任务）
      const pair = JSON.parse(await ev(`JSON.stringify((()=>{
        const s=${stored()};
        const ids=[...document.querySelectorAll('#board .card')].slice(0,2).map(n=>n.dataset.tid);
        const find=id=>s.tasks.find(t=>t.id===id)||{blockedBy:[]};
        return {a:ids[0],b:ids[1],an:find(ids[0]).code,bn:find(ids[1]).code,
                adeps:find(ids[0]).blockedBy.length,bdeps:find(ids[1]).blockedBy.length};
      })())`));
      ok(pair.a && pair.b, "看板上不足两张卡片，无法验证依赖");
      const dep = async (owner, target) => {
        await ev(`document.querySelector('.card[data-tid="${owner}"]').click()`);
        await sleep(220);
        await ev(`(()=>{const o=[...document.getElementById('fBlockedBy').options].find(x=>x.value==='${target}');if(o)o.selected=true;document.getElementById('taskForm').dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));return 1})()`);
        await sleep(320);
        return JSON.parse(await ev(`JSON.stringify((()=>{
          const s=${stored()};const t=s.tasks.find(x=>x.id==='${owner}');
          return {deps:t.blockedBy.length,toast:[...document.querySelectorAll('#toastBox .toast')].map(n=>n.textContent).join('|')};
        })())`));
      };
      const first = await dep(pair.a, pair.b);
      ok(first.deps === pair.adeps + 1, `前置依赖未写入：${JSON.stringify(first)}`);
      const second = await dep(pair.b, pair.a);
      ok(second.deps === pair.bdeps, `循环依赖未被拦截：${JSON.stringify(second)}`);
      ok(/循环依赖/.test(second.toast), `缺少循环依赖提示：${second.toast}`);
      return `${pair.an} 依赖 ${pair.bn} 正常；反向依赖被拦截并提示`;
    });

    /* 新能力回归：查询、甘特、规则、字段、流转、工时、通知、体检、撤销、Markdown、审计 */
    const clearBoardFilters = async () => {
      await ev(`(()=>{const s=document.getElementById('searchInput');s.value='';s.dispatchEvent(new Event('input',{bubbles:true}));const p=document.getElementById('filterPriority');p.value='';p.dispatchEvent(new Event('change',{bubbles:true}));const t=document.getElementById('filterTag');t.value='';t.dispatchEvent(new Event('change',{bubbles:true}));const m=document.getElementById('filterMine');m.checked=false;m.dispatchEvent(new Event('change',{bubbles:true}));return 1})()`);
      await sleep(200);
    };
    const openHubTab = async (tab) => {
      await ev(`document.getElementById('btnHub').click()`);
      await sleep(180);
      await ev(`document.querySelector('#hubTabs [data-tab="${tab}"]').click()`);
      await sleep(180);
    };
    const closeHub = async () => {
      await ev(`document.getElementById('btnHubClose').click()`);
      await sleep(150);
    };
    const openCardByTitle = async (title) => {
      const hit = await ev(`(()=>{const c=[...document.querySelectorAll('#board .card')].find(n=>n.querySelector('.card-title').textContent===${JSON.stringify(title)});if(c)c.click();return !!c})()`);
      await sleep(280);
      return hit;
    };

    await step("TC-E35", "查询 DSL 筛选与错误定位", async () => {
      await clearBoardFilters();
      // 不依赖历史数据：先造一条确定满足查询的任务
      await ev(`document.getElementById('btnNewTask').click()`);
      await ev(`(()=>{const g=id=>document.getElementById(id);g('fTitle').value='E2E查询样本';g('fPriority').value='high';g('fTags').value='e2e, 自动';g('taskForm').dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));return 1})()`);
      await sleep(320);
      await clearBoardFilters();
      try {
      await ev(`(()=>{const s=document.getElementById('searchInput');s.value='priority = high AND tag in (e2e, 自动)';s.dispatchEvent(new Event('input',{bubbles:true}));return 1})()`);
      await sleep(320);
      const dsl = JSON.parse(await ev(`JSON.stringify({
        cards:[...document.querySelectorAll('#board .card')].map(n=>n.dataset.priority),
        hint:document.getElementById('queryHint').textContent,
        kind:document.getElementById('queryHint').dataset.kind,
        hidden:document.getElementById('queryHint').hidden
      })`));
      ok(dsl.cards.length > 0 && dsl.cards.every((p) => p === "high"), `DSL 未按优先级过滤：${JSON.stringify(dsl)}`);
      ok(dsl.hidden === false && dsl.kind === "ok" && /查询语法/.test(dsl.hint), `DSL 提示未出现：${JSON.stringify(dsl)}`);

      await ev(`(()=>{const s=document.getElementById('searchInput');s.value='priority =';s.dispatchEvent(new Event('input',{bubbles:true}));return 1})()`);
      await sleep(280);
      const bad = JSON.parse(await ev(`JSON.stringify({hint:document.getElementById('queryHint').textContent,kind:document.getElementById('queryHint').dataset.kind})`));
      ok(bad.kind === "error" && /第 11 个字符/.test(bad.hint), `错误定位不准确：${JSON.stringify(bad)}`);
      return `高优命中 ${dsl.cards.length} 条；非法查询定位到第 11 个字符`;
      } finally {
        await clearBoardFilters();
      }
    });

    await step("TC-E36", "甘特视图绘制依赖与关键路径", async () => {
      await ev(`document.querySelector('.nav-item[data-view="gantt"]').click()`);
      await sleep(380);
      const g = JSON.parse(await ev(`JSON.stringify((()=>{
        const svg=document.querySelector('#ganttWrap svg');
        const sr=svg.getBoundingClientRect();
        const bar=document.querySelector('#ganttWrap .gantt-bar');
        const br=bar?bar.getBoundingClientRect():{width:0,height:0};
        return {
          bars:document.querySelectorAll('#ganttWrap .gantt-bar').length,
          critical:document.querySelectorAll('#ganttWrap .gantt-bar.critical').length,
          deps:document.querySelectorAll('#ganttWrap .gantt-dep').length,
          svg:!!svg,
          svgW:Math.round(sr.width), svgH:Math.round(sr.height),
          barW:Math.round(br.width), barH:Math.round(br.height),
          hint:document.getElementById('ganttHint').textContent
        };
      })())`));
      ok(g.svg && g.bars > 0 && g.critical > 0, `甘特未绘制：${JSON.stringify(g)}`);
      ok(/关键路径/.test(g.hint), `缺少关键路径摘要：${g.hint}`);
      // 全局 svg 样式曾把画布压成 18×18 图标，这里锁死真实渲染尺寸
      ok(g.svgW > 480 && g.svgH > 120, `甘特画布尺寸异常：${g.svgW}×${g.svgH}`);
      ok(g.barW >= 8 && g.barH >= 8, `甘特条尺寸异常：${g.barW}×${g.barH}`);
      await cdp.shot("07-gantt.png");
      await ev(`document.querySelector('#ganttWrap .gantt-row').dispatchEvent(new MouseEvent('click',{bubbles:true}))`);
      await sleep(260);
      ok((await ev(`document.getElementById('taskModal').open`)) === true, "点击甘特条未打开任务");
      await ev(`document.getElementById('btnCancelTask').click()`);
      await ev(`document.querySelector('.nav-item[data-view="board"]').click()`);
      await sleep(200);
      return `${g.bars} 个任务条（${g.barW}×${g.barH}）/ ${g.deps} 条依赖 / 关键路径高亮 ${g.critical}`;
    });

    await step("TC-E37", "自动化规则创建并在任务创建时触发", async () => {
      await openHubTab("rules");
      await ev(`(()=>{
        document.getElementById('ruleName').value='E2E高优打标';
        document.getElementById('ruleTrigger').value='task.created';
        document.getElementById('ruleField').value='priority';
        document.getElementById('ruleOp').value='=';
        document.getElementById('ruleValue').value='high';
        document.getElementById('ruleAction').value='addTag';
        document.getElementById('ruleActionValue').value='自动化命中';
        document.getElementById('btnAddRule').click();return 1})()`);
      await sleep(300);
      const rule = JSON.parse(await ev(`JSON.stringify((()=>{const s=${stored()};return {n:s.rules.length,name:s.rules[0]?.name,desc:document.getElementById('hubBody').textContent.includes('E2E高优打标')};})())`));
      ok(rule.n === 1 && rule.name === "E2E高优打标" && rule.desc, `规则未保存：${JSON.stringify(rule)}`);
      await cdp.shot("08-hub-rules.png");
      await closeHub();

      await ev(`document.getElementById('btnNewTask').click()`);
      await ev(`(()=>{document.getElementById('fTitle').value='E2E规则触发';document.getElementById('fPriority').value='high';document.getElementById('taskForm').dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));return 1})()`);
      await sleep(380);
      const fired = JSON.parse(await ev(`JSON.stringify((()=>{const s=${stored()};const t=s.tasks.find(x=>x.title==='E2E规则触发');return {tags:t?.tags||[],act:(t?.activity||[]).map(a=>a.text).join('|')};})())`));
      ok(fired.tags.includes("自动化命中"), `规则动作未落库：${JSON.stringify(fired)}`);
      ok(/规则/.test(fired.act), `缺少规则执行动态：${fired.act}`);
      return `规则命中并写入标签，任务动态记录「规则」`;
    });

    await step("TC-E38", "自定义字段定义、填写与卡片展示", async () => {
      await openHubTab("fields");
      await ev(`(()=>{document.getElementById('cfLabel').value='客户';document.getElementById('cfType').value='text';document.getElementById('btnAddField').click();return 1})()`);
      await sleep(300);
      const def = JSON.parse(await ev(`JSON.stringify((()=>{const s=${stored()};return {n:s.customFields.length,key:s.customFields[0]?.key};})())`));
      ok(def.n === 1 && def.key === "客户", `字段定义未保存：${JSON.stringify(def)}`);
      await closeHub();

      ok(await openCardByTitle("E2E规则触发"), "找不到目标任务");
      await ev(`(()=>{const e=document.getElementById('cf_客户');e.value='极光科技';document.getElementById('taskForm').dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));return 1})()`);
      await sleep(380);
      const saved = JSON.parse(await ev(`JSON.stringify((()=>{const s=${stored()};const t=s.tasks.find(x=>x.title==='E2E规则触发');return {value:t?.fields?.['客户']};})())`));
      const chip = await ev(`(()=>{const c=[...document.querySelectorAll('#board .card')].find(n=>n.querySelector('.card-title').textContent==='E2E规则触发');return !!c && c.textContent.includes('极光科技')})()`);
      ok(saved.value === "极光科技" && chip, `字段值或卡片摘要缺失：${JSON.stringify(saved)} / ${chip}`);
      return `field.客户 = 极光科技，卡片显示字段摘要`;
    });

    await step("TC-E39", "流转规则拦截缺负责人的换列", async () => {
      await openHubTab("workflow");
      // 取当前项目里第一个非首列、非完成列作为目标，避免依赖具体列名
      const target = JSON.parse(await ev(`JSON.stringify((()=>{const s=${stored()};const p=s.projects.find(x=>x.id===s.activeProjectId);const cols=s.columns.filter(c=>c.projectId===p.id).sort((a,b)=>a.order-b.order);const c=cols.find(x=>!/完成|done|待办|todo/i.test(x.name))||cols[1]||cols[0];return {id:c.id,name:c.name,names:cols.map(x=>x.name)};})())`));
      const cid = await ev(`(()=>{const r=document.querySelector('.workflow-row[data-col="${target.id}"]');const box=r?.querySelector('[data-wf-field="assignee"]');if(box)box.checked=true;return r?r.dataset.col:''})()`);
      ok(cid, `未找到「${target.name}」列的流转配置，现有列：${target.names.join("/")}`);
      await ev(`document.getElementById('btnSaveWorkflow').click()`);
      await sleep(250);
      await closeHub();

      ok(await openCardByTitle("E2E规则触发"), "找不到目标任务");
      await ev(`(()=>{document.getElementById('fColumn').value='${cid}';document.getElementById('taskForm').dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));return 1})()`);
      await sleep(350);
      const blocked = JSON.parse(await ev(`JSON.stringify({
        open:document.getElementById('taskModal').open,
        toast:[...document.querySelectorAll('#toastBox .toast')].map(n=>n.textContent).join('|'),
        col:${stored()}.tasks.find(t=>t.title==='E2E规则触发')?.columnId
      })`));
      ok(blocked.open === true && /负责人/.test(blocked.toast), `未拦住缺负责人：${JSON.stringify(blocked)}`);
      ok(blocked.col !== cid, `被拦截却已换列：${blocked.col}`);

      await ev(`(()=>{document.getElementById('fAssignee').value='小明';document.getElementById('taskForm').dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));return 1})()`);
      await sleep(400);
      const moved = JSON.parse(await ev(`JSON.stringify((()=>{const t=${stored()}.tasks.find(x=>x.title==='E2E规则触发');return {col:t?.columnId,assignee:t?.assignee};})())`));
      ok(moved.col === cid && moved.assignee === "小明", `补齐后仍未放行：${JSON.stringify(moved)}`);
      return `缺负责人被拦下且不落库；补人后进入「${target.name}」`;
    });

    await step("TC-E40", "任务计时与手工补录工时", async () => {
      ok(await openCardByTitle("E2E规则触发"), "找不到目标任务");
      await ev(`document.getElementById('btnTimer').click()`);
      await sleep(1300);
      await ev(`document.getElementById('btnTimer').click()`);
      await sleep(350);
      await ev(`(()=>{document.getElementById('fWorkMinutes').value='30';document.getElementById('fWorkNote').value='E2E补录';document.getElementById('btnAddWork').click();return 1})()`);
      await sleep(350);
      const wl = JSON.parse(await ev(`JSON.stringify((()=>{
        const s=${stored()};const t=s.tasks.find(x=>x.title==='E2E规则触发');
        const logs=s.worklogs.filter(w=>w.taskId===t.id);
        return {n:logs.length,total:logs.reduce((a,b)=>a+b.seconds,0),manual:logs.some(w=>w.note==='E2E补录')};
      })())`));
      ok(wl.n >= 2 && wl.total >= 1800 && wl.manual, `工时未记录：${JSON.stringify(wl)}`);
      await cdp.shot("09-task-detail.png");
      await ev(`document.getElementById('btnCancelTask').click()`);
      return `${wl.n} 条记录，合计 ${wl.total} 秒（含 30 分钟补录）`;
    });

    await step("TC-E41", "周报按工时汇总并生成 Markdown", async () => {
      await openHubTab("report");
      const rep = await ev(`document.getElementById('reportPreview').textContent`);
      ok(rep.includes("周报") && rep.includes("总工时") && rep.includes("E2E规则触发"), `周报内容不完整：${rep.slice(0, 120)}`);
      await closeHub();
      return `周报含总工时与任务耗时：${rep.split("\n")[2] || ""}`;
    });

    await step("TC-E42", "@提及生成通知并可全部已读", async () => {
      ok(await openCardByTitle("E2E规则触发"), "找不到目标任务");
      await ev(`(()=>{document.getElementById('fComment').value='@所有人 E2E 通知测试';document.getElementById('btnAddComment').click();return 1})()`);
      await sleep(350);
      const mention = JSON.parse(await ev(`JSON.stringify((()=>{const s=${stored()};const n=s.notifications.find(x=>/提到所有人/.test(x.title));return {ok:!!n,to:n?.to,title:n?.title};})())`));
      ok(mention.ok && mention.to === "", `提及通知未生成：${JSON.stringify(mention)}`);
      await ev(`document.getElementById('btnCancelTask').click()`);
      await sleep(200);

      await ev(`document.getElementById('btnNotif').click()`);
      await sleep(220);
      const panel = JSON.parse(await ev(`JSON.stringify({hidden:document.getElementById('notifPanel').hidden,text:document.getElementById('notifList').textContent})`));
      ok(panel.hidden === false && panel.text.includes("通知"), "通知面板未打开或为空");
      await ev(`document.getElementById('btnNotifRead').click()`);
      await sleep(300);
      const badge = await ev(`document.getElementById('notifBadge').hidden`);
      ok(badge === true, "全部已读后角标未清除");
      return `广播通知写入，面板可打开，已读后角标清除`;
    });

    await step("TC-E43", "项目体检识别重复标题", async () => {
      await ev(`document.getElementById('btnNewTask').click()`);
      await ev(`(()=>{document.getElementById('fTitle').value='E2E规则触发';document.getElementById('taskForm').dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));return 1})()`);
      await sleep(350);
      await openHubTab("health");
      await ev(`document.getElementById('btnRunHealth').click()`);
      await sleep(400);
      const health = JSON.parse(await ev(`JSON.stringify({items:document.querySelectorAll('#hubBody .health-item').length,text:document.getElementById('hubBody').textContent})`));
      ok(health.items > 0 && health.text.includes("重复标题"), `体检未识别重复标题：${JSON.stringify({items:health.items})}`);
      await closeHub();
      return `${health.items} 项体检结果，包含「重复标题」`;
    });

    await step("TC-E44", "撤销与重做覆盖任务创建", async () => {
      await ev(`document.getElementById('btnNewTask').click()`);
      await ev(`(()=>{document.getElementById('fTitle').value='E2E撤销测试';document.getElementById('taskForm').dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));return 1})()`);
      await sleep(400);
      const created = await ev(`${stored()}.tasks.some(t=>t.title==='E2E撤销测试')`);
      ok(created, "任务未创建");

      await ev(`document.dispatchEvent(new KeyboardEvent('keydown',{key:'z',ctrlKey:true,bubbles:true}))`);
      await sleep(400);
      const undone = await ev(`${stored()}.tasks.some(t=>t.title==='E2E撤销测试')`);
      ok(undone === false, "撤销后任务仍在");

      await ev(`document.dispatchEvent(new KeyboardEvent('keydown',{key:'z',ctrlKey:true,shiftKey:true,bubbles:true}))`);
      await sleep(400);
      const redone = await ev(`${stored()}.tasks.some(t=>t.title==='E2E撤销测试')`);
      ok(redone === true, "重做后任务未恢复");
      return `创建 → Ctrl+Z 撤销 → Ctrl+Shift+Z 重做，闭环正常`;
    });

    await step("TC-E45", "评论 Markdown 安全渲染", async () => {
      ok(await openCardByTitle("E2E规则触发"), "找不到目标任务");
      await ev(`(()=>{const tick=String.fromCharCode(96);document.getElementById('fComment').value='**重点** 看 '+tick+'code'+tick;document.getElementById('btnAddComment').click();return 1})()`);
      await sleep(350);
      const html = await ev(`document.getElementById('threadList').innerHTML`);
      ok(html.includes("<strong>重点</strong>") && html.includes("<code>code</code>"), `Markdown 未渲染：${html.slice(0, 160)}`);
      await ev(`document.getElementById('btnCancelTask').click()`);
      return `粗体与行内代码按标签渲染，文本仍先转义`;
    });

    await step("TC-E46", "审计日志记录关键操作", async () => {
      await openHubTab("audit");
      const audit = JSON.parse(await ev(`JSON.stringify({items:document.querySelectorAll('#hubBody .audit-item').length,text:document.getElementById('hubBody').textContent,stored:${stored()}.audit.length})`));
      ok(audit.items >= 5 && audit.stored >= 5, `审计条目不足：${JSON.stringify(audit)}`);
      ok(/创建任务|自动化|移动任务/.test(audit.text), "审计日志缺少关键动作");
      await cdp.shot("10-audit.png");
      await closeHub();
      return `${audit.items} 条可见记录（存储 ${audit.stored} 条）`;
    });


    await step("TC-E47", "上传 Word 生成草稿并改写后建立计划", async () => {
      await openImport(ev, cdp);
      await cdp.shot("13-import-pick.png");
      await pickImportFile(ev, "e2e-plan.docx", makeDocxFixture());
      await waitFor(async () => (await ev(`document.querySelectorAll('#importScan .scan-item').length`)) > 0, 6000, "识别结果");
      const scan = JSON.parse(await ev(`JSON.stringify({
        items: document.querySelectorAll('#importScan .scan-item').length,
        text: document.getElementById('importScan').textContent,
        conf: document.querySelector('#importScan .scan-badge')?.textContent || ''
      })`));
      ok(scan.items === 1, `扫描页条目数异常：${scan.items}`);
      ok(scan.text.includes("E2E 官网改版"), `未识别文档标题：${scan.text.slice(0, 120)}`);
      ok(/高置信/.test(scan.conf), `置信度标注异常：${scan.conf}`);
      await cdp.shot("14-import-scan.png");

      await ev(`document.getElementById('btnImportNext').click()`);
      await sleep(220);
      const edit = JSON.parse(await ev(`JSON.stringify({
        phases: document.querySelectorAll('#importDraft .draft-phase').length,
        rows: document.querySelectorAll('#importDraft tbody tr').length,
        title: document.getElementById('importTitle').value,
        firstAssignee: document.querySelector('#importDraft tbody tr input[data-field="assignee"]')?.value || ""
      })`));
      ok(edit.phases >= 2 && edit.rows >= 3, `草稿结构异常：${JSON.stringify(edit)}`);
      ok(edit.title.includes("E2E"), `计划名称未带出：${edit.title}`);
      ok(edit.firstAssignee === "张三", `负责人未从 @ 提及解析：${edit.firstAssignee}`);

      await ev(`(() => {
        const input = document.querySelector('#importDraft tbody tr input[data-field="title"]');
        input.value = 'E2E 改写后的任务';
        input.dispatchEvent(new Event('input', { bubbles: true }));
        return 1;
      })()`);
      await sleep(120);
      await ev(`document.getElementById('btnImportNext').click()`);
      await waitFor(async () => (await ev(`${stored()}.tasks.some(t => t.title === 'E2E 改写后的任务')`)) === true, 6000, "任务落库");

      const done = JSON.parse(await ev(`JSON.stringify({
        task: ${stored()}.tasks.find(t => t.title === 'E2E 改写后的任务'),
        imports: ${stored()}.imports.length,
        donePane: !!document.querySelector('#importDone [data-import-open]')
      })`));
      ok(done.task && done.task.tags.some((x) => x.startsWith("阶段/")), `阶段未转成标签：${JSON.stringify(done.task?.tags)}`);
      ok(done.task.estimate === 24, `工时未换算成小时：${done.task?.estimate}`);
      ok(done.imports >= 1, "导入历史未写入");
      ok(done.donePane, "未显示完成页");
      await cdp.shot("11-import-done.png");
      return `${edit.phases} 阶段 / ${edit.rows} 行；改写 1 条后落库，标签 ${done.task.tags[0]}`;
    });

    await step("TC-E48", "Excel 表头映射并跳过已完成行", async () => {
      await openImport(ev, cdp);
      await pickImportFile(ev, "e2e-plan.xlsx", makeXlsxFixture());
      await waitFor(async () => (await ev(`document.querySelectorAll('#importScan .scan-item').length`)) > 0, 6000, "识别结果");
      const scanText = await ev(`document.getElementById('importScan').textContent`);
      ok(/1 项任务/.test(scanText), `应只保留未完成行：${scanText.slice(0, 160)}`);
      await ev(`document.getElementById('btnImportNext').click()`);
      await sleep(220);
      const rows = JSON.parse(await ev(`JSON.stringify([...document.querySelectorAll('#importDraft tbody tr')].map((tr) => ({
        title: tr.querySelector('input[data-field="title"]').value,
        who: tr.querySelector('input[data-field="assignee"]').value,
        est: tr.querySelector('input[data-field="estimate"]').value
      })))`));
      ok(rows.length === 1, `行数异常：${JSON.stringify(rows)}`);
      ok(rows[0].title === "登录页改版" && rows[0].who === "李雷" && rows[0].est === "8", `字段映射异常：${JSON.stringify(rows[0])}`);
      await cdp.shot("12-import-draft.png");
      return "表头映射到标题/负责人/工时，已完成行被跳过";
    });

    await step("TC-E49", "PPT 每页一节并提取正文条目", async () => {
      await openImport(ev, cdp);
      await pickImportFile(ev, "e2e-plan.pptx", makePptxFixture());
      await waitFor(async () => (await ev(`document.querySelectorAll('#importScan .scan-item').length`)) > 0, 6000, "识别结果");
      await ev(`document.getElementById('btnImportNext').click()`);
      await sleep(220);
      const phases = JSON.parse(await ev(`JSON.stringify([...document.querySelectorAll('#importDraft .draft-phase-name')].map((i) => i.value))`));
      ok(phases.length === 2, `阶段数异常：${JSON.stringify(phases)}`);
      ok(phases[0] === "需求评审" && phases[1] === "开发排期", `阶段名未取幻灯片标题：${JSON.stringify(phases)}`);
      const rows = await ev(`document.querySelectorAll('#importDraft tbody tr').length`);
      ok(rows >= 3, `正文条目未转成任务：${rows}`);
      return `${phases.join(" / ")}，共 ${rows} 项任务`;
    });

    await step("TC-E50", "不支持的文件给出原因而不是静默失败", async () => {
      await openImport(ev, cdp);
      const ole = Buffer.alloc(600);
      Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]).copy(ole, 0);
      await pickImportFile(ev, "e2e-legacy.doc", ole);
      await waitFor(async () => (await ev(`document.querySelectorAll('#importScan .scan-item').length`)) > 0, 6000, "识别结果");
      const fail = JSON.parse(await ev(`JSON.stringify({
        fail: document.querySelectorAll('#importScan .scan-item.fail').length,
        text: document.getElementById('importScan').textContent
      })`));
      ok(fail.fail === 1, `未标记为失败：${JSON.stringify(fail)}`);
      ok(/另存为/.test(fail.text), `缺少可执行的提示：${fail.text.slice(0, 160)}`);
      await ev(`document.getElementById('btnImportNext').click()`);
      await sleep(150);
      const status = await ev(`document.getElementById('importStatus').textContent`);
      ok(/至少/.test(status), `未阻止进入下一步：${status}`);
      ok((await ev(`document.getElementById('view-import').querySelector('[data-pane="scan"]').hidden`)) === false, "错误地进入了草稿页");
      return "旧版 .doc 被识别为不可解析，并提示另存为 .docx";
    });

    await step("TC-E51", "草稿在刷新后可恢复", async () => {
      await openImport(ev, cdp);
      await cdp.shot("13-import-pick.png");
      await pickImportFile(ev, "e2e-plan.docx", makeDocxFixture());
      await waitFor(async () => (await ev(`document.querySelectorAll('#importScan .scan-item').length`)) > 0, 6000, "识别结果");
      await ev(`document.getElementById('btnImportNext').click()`);
      await sleep(300);
      const before = await ev(`document.querySelectorAll('#importDraft tbody tr').length`);
      ok(before >= 3, `草稿行数异常：${before}`);
      await cdp.send("Page.reload", { ignoreCache: false });
      await waitFor(async () => (await ev(`document.querySelectorAll('#projectList li').length`)) > 0, 10000, "刷新后启动");
      await ev(`document.querySelector('[data-view="import"]').click()`);
      await sleep(300);
      const restored = JSON.parse(await ev(`JSON.stringify({
        rows: document.querySelectorAll('#importDraft tbody tr').length,
        step: document.querySelector('#importSteps li.active')?.dataset.step || '',
        status: document.getElementById('importStatus').textContent
      })`));
      ok(restored.step === "edit" && restored.rows === before, `未恢复到草稿页：${JSON.stringify(restored)}`);
      ok(/恢复/.test(restored.status), `没有提示已恢复：${restored.status}`);
      return `刷新后恢复到草稿页，${restored.rows} 行任务仍在`;
    });


    /* 列表视图：表格内联编辑是批量改字段的主路径 */
    await step("TC-E52", "列表视图渲染、表头排序与 aria 状态", async () => {
      await clearBoardFilters();
      await ev(`document.querySelector('.nav-item[data-view="list"]').click()`);
      await sleep(260);
      const info = JSON.parse(await ev(`JSON.stringify({
        rows: document.querySelectorAll('#listBody .list-row').length,
        heads: document.querySelectorAll('#listHead th').length,
        sorts: [...document.querySelectorAll('#listHead [data-sort]')].map(b => b.dataset.sort),
        summary: document.getElementById('listSummary').textContent,
        firstCode: document.querySelector('#listBody .list-row .list-code')?.textContent || ''
      })`));
      ok(info.rows > 0, `列表没有渲染出任务：${JSON.stringify(info)}`);
      ok(info.heads === 11, `表头应为 11 列（勾选 + 9 字段 + 操作），实际 ${info.heads}`);
      ok(info.sorts.length === 9, `可排序列应为 9 个，实际 ${info.sorts.length}`);
      ok(/项/.test(info.summary) && /预估/.test(info.summary), `汇总行缺失：${info.summary}`);

      const titles = () => ev(`JSON.stringify([...document.querySelectorAll('#listBody .list-row input[data-field="title"]')].map(i => i.value))`);
      const before = JSON.parse(await titles());
      await ev(`document.querySelector('#listHead [data-sort="title"]').click()`);
      await sleep(200);
      const asc = JSON.parse(await titles());
      const ascOk = asc.every((t, i) => i === 0 || asc[i - 1].toLowerCase() <= t.toLowerCase());
      ok(ascOk, `升序排序未生效：${JSON.stringify(asc.slice(0, 4))}`);
      ok(JSON.stringify(asc) !== JSON.stringify(before) || asc.length <= 1, "点击表头后顺序没有变化");

      await ev(`document.querySelector('#listHead [data-sort="title"]').click()`);
      await sleep(200);
      const desc = JSON.parse(await titles());
      const descOk = desc.every((t, i) => i === 0 || desc[i - 1].toLowerCase() >= t.toLowerCase());
      ok(descOk, `降序排序未生效：${JSON.stringify(desc.slice(0, 4))}`);

      const aria = JSON.parse(await ev(`JSON.stringify({
        title: document.querySelector('#listHead th[aria-sort]:not([aria-sort="none"])')?.getAttribute('aria-sort') || '',
        others: [...document.querySelectorAll('#listHead th[aria-sort="none"]')].length
      })`));
      ok(aria.title === "descending", `aria-sort 未标记降序：${aria.title}`);
      ok(aria.others === 8, `未排序列的 aria-sort 应为 none，实际 ${aria.others} 个`);
      await cdp.shot("15-list-view.png");
      return `${info.rows} 行 · 11 列 · 升序与降序均生效`;
    });

    await step("TC-E53", "列表单元格内联编辑并落库", async () => {
      await ev(`document.querySelector('.nav-item[data-view="list"]').click()`);
      await sleep(220);
      const tid = await ev(`document.querySelector('#listBody .list-row').dataset.tid`);
      const edit = async (field, value) => {
        await ev(`(() => {
          const row = document.querySelector('#listBody .list-row[data-tid="${tid}"]');
          const el = row.querySelector('[data-field="${field}"]');
          el.value = ${JSON.stringify(value)};
          el.dispatchEvent(new Event('change', { bubbles: true }));
          return 1;
        })()`);
        await sleep(200);
      };

      await edit("title", "列表内联改写的任务");
      const afterTitle = await ev(`${stored()}.tasks.find(t => t.id === '${tid}').title`);
      ok(afterTitle === "列表内联改写的任务", `标题未落库：${afterTitle}`);

      await edit("assignee", "列表测试员");
      await edit("estimate", "6");
      await edit("due", "2026/12/25");
      const after = JSON.parse(await ev(`JSON.stringify((() => {
        const t = ${stored()}.tasks.find(x => x.id === '${tid}');
        return { assignee: t.assignee, estimate: t.estimate, due: t.due };
      })())`));
      ok(after.assignee === "列表测试员", `负责人未落库：${after.assignee}`);
      ok(after.estimate === 6, `工时未落库：${after.estimate}`);
      ok(after.due === "2026-12-25", `斜杠日期未标准化成 ISO：${after.due}`);

      // 非法日期必须被拒绝，且不能污染已有数据
      await edit("due", "13月45");
      const kept = await ev(`${stored()}.tasks.find(t => t.id === '${tid}').due`);
      ok(kept === "2026-12-25", `非法日期覆盖了原值：${kept}`);

      // 改到完成列：走与拖拽同一条 commitColumnChange 路径
      const doneId = await ev(`(() => {
        const d = JSON.parse(localStorage.getItem('nexusboard.v1'));
        const cols = d.columns.filter(c => c.projectId === d.activeProjectId).sort((a, b) => a.order - b.order);
        const done = cols.find(c => /完成|done/i.test(c.name));
        return done ? done.id : "";
      })()`);
      ok(!!doneId, "当前项目没有完成列，无法验证完成联动");
      await edit("columnId", doneId);
      const done = JSON.parse(await ev(`JSON.stringify((() => {
        const t = ${stored()}.tasks.find(x => x.id === '${tid}');
        return { columnId: t.columnId, completedAt: t.completedAt };
      })())`));
      ok(done.columnId === doneId, `改列未落库：${done.columnId}`);
      ok(typeof done.completedAt === "number", `改到完成列未写入完成时间：${done.completedAt}`);
      return `标题/负责人/工时/日期均落库；非法日期被拒；改列联动完成时间`;
    });

    await step("TC-E54", "列表多选与批量条共享同一选择集", async () => {
      await ev(`document.querySelector('.nav-item[data-view="list"]').click()`);
      await sleep(220);
      await ev(`(() => {
        const boxes = [...document.querySelectorAll('#listBody [data-select]')].slice(0, 2);
        boxes.forEach(b => { b.checked = true; b.dispatchEvent(new Event('change', { bubbles: true })); });
        return 1;
      })()`);
      await sleep(250);
      const picked = JSON.parse(await ev(`JSON.stringify({
        bar: document.getElementById('batchBar').hidden,
        count: document.getElementById('batchCount').textContent,
        ids: [...document.querySelectorAll('#listBody [data-select]')].filter(b => b.checked).length
      })`));
      ok(picked.bar === false, "批量条在列表视图下没有出现");
      ok(picked.count === "2" && picked.ids === 2, `选择集数量不一致：${JSON.stringify(picked)}`);

      await ev(`(() => {
        const p = document.getElementById('batchPriority');
        p.value = 'high';
        p.dispatchEvent(new Event('change', { bubbles: true }));
        return 1;
      })()`);
      await sleep(300);
      const list = JSON.parse(await ev(`JSON.stringify(${stored()}.tasks.filter(t => t.priority === 'high' && t.title === '列表内联改写的任务').length)`));
      ok(list === 1, `批量改优先级未落库：${list}`);

      await ev(`document.getElementById('batchClear').click()`);
      await sleep(200);
      const cleared = JSON.parse(await ev(`JSON.stringify({
        bar: document.getElementById('batchBar').hidden,
        checked: [...document.querySelectorAll('#listBody [data-select]')].filter(b => b.checked).length
      })`));
      ok(cleared.bar === true && cleared.checked === 0, `取消选择未清空：${JSON.stringify(cleared)}`);
      return "勾选 2 行后批量条浮现，批量改优先级落库，取消选择清空";
    });

    await step("TC-E55", "顶栏筛选在列表视图生效且阶段列可编辑", async () => {
      await ev(`document.querySelector('.nav-item[data-view="list"]').click()`);
      await sleep(220);
      const base = await ev(`document.querySelectorAll('#listBody .list-row').length`);
      ok(base > 0, "列表基线为空，无法验证筛选");

      await ev(`(() => {
        const s = document.getElementById('searchInput');
        s.value = '列表内联改写';
        s.dispatchEvent(new Event('input', { bubbles: true }));
        return 1;
      })()`);
      await sleep(260);
      const filtered = JSON.parse(await ev(`JSON.stringify({
        rows: document.querySelectorAll('#listBody .list-row').length,
        summary: document.getElementById('listSummary').textContent
      })`));
      ok(filtered.rows === 1 && filtered.rows < base, `搜索未在列表视图生效：${JSON.stringify(filtered)}`);

      // 阶段写入 tags 里的 `阶段/` 前缀，不改看板列
      await ev(`(() => {
        const el = document.querySelector('#listBody .list-row input[data-field="phase"]');
        el.value = '验收';
        el.dispatchEvent(new Event('change', { bubbles: true }));
        return 1;
      })()`);
      await sleep(260);
      const tags = JSON.parse(await ev(`JSON.stringify((${stored()}.tasks.find(t => t.title === '列表内联改写的任务') || {}).tags || [])`));
      ok(tags.includes("阶段/验收"), `阶段未写成标签：${JSON.stringify(tags)}`);

      await ev(`(() => {
        const s = document.getElementById('searchInput');
        s.value = '不存在的任务名 xyzzy';
        s.dispatchEvent(new Event('input', { bubbles: true }));
        return 1;
      })()`);
      await sleep(260);
      const empty = JSON.parse(await ev(`JSON.stringify({
        rows: document.querySelectorAll('#listBody .list-row').length,
        empty: document.getElementById('listEmpty').hidden
      })`));
      ok(empty.rows === 0 && empty.empty === false, `空结果未显示占位：${JSON.stringify(empty)}`);

      await clearBoardFilters();
      ok((await ev(`document.querySelectorAll('#listBody .list-row').length`)) === base, "清空筛选后行数未恢复基线");
      return `筛选前 ${base} 行、命中 1 行、空结果有占位；阶段落成标签`;
    });


    await step("TC-E56", "弹窗语义与页签键盘可达", async () => {
      await ev(`document.getElementById('btnHub').click()`);
      await sleep(220);
      const sem = JSON.parse(await ev(`JSON.stringify({
        labelledby: document.getElementById('hubModal').getAttribute('aria-labelledby'),
        title: document.getElementById('hubTitle')?.textContent || '',
        open: document.getElementById('hubModal').open,
        tabs: [...document.querySelectorAll('#hubTabs .hub-tab')].map(b => ({
          tab: b.dataset.tab, selected: b.getAttribute('aria-selected'), focusable: b.tabIndex
        }))
      })`));
      ok(sem.open === true, "扩展中心未打开");
      ok(sem.labelledby === "hubTitle" && sem.title === "扩展中心", `缺少 aria-labelledby 指向：${sem.labelledby}/${sem.title}`);
      const on = sem.tabs.filter((t) => t.selected === "true");
      ok(on.length === 1, `必须恰好一个页签被选中，实际 ${on.length}`);
      ok(on[0].focusable === 0, "选中页签应可 Tab 聚焦");
      ok(sem.tabs.filter((t) => t.focusable === -1).length === sem.tabs.length - 1, `未选中页签不应进入 Tab 序列：${JSON.stringify(sem.tabs)}`);

      // 方向键切换到下一个页签，焦点跟过去
      const before = on[0].tab;
      await ev(`(() => {
        const el = document.querySelector('#hubTabs .hub-tab[aria-selected="true"]');
        el.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
        return 1;
      })()`);
      await sleep(220);
      const after = JSON.parse(await ev(`JSON.stringify({
        tab: document.querySelector('#hubTabs .hub-tab[aria-selected="true"]')?.dataset.tab || '',
        focused: document.activeElement?.dataset?.tab || ''
      })`));
      ok(after.tab !== before, `方向键未切换页签：${after.tab}`);
      ok(after.focused === after.tab, `切换后焦点未跟随：${after.focused}`);

      // 原生 dialog 的 Esc 必须能关掉；关掉后不应留下 open 状态
      await ev(`document.getElementById('hubModal').dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))`);
      await ev(`document.getElementById('btnHubClose').click()`);
      await sleep(150);
      ok((await ev(`document.getElementById('hubModal').open`)) === false, "扩展中心未关闭");

      await ev(`document.getElementById('btnNewTask').click()`);
      await sleep(220);
      const modal = JSON.parse(await ev(`JSON.stringify({
        labelledby: document.getElementById('taskModal').getAttribute('aria-labelledby'),
        titleId: document.getElementById('taskModalTitle')?.id || '',
        focused: document.activeElement?.id || ''
      })`));
      ok(modal.labelledby === "taskModalTitle" && modal.titleId === "taskModalTitle", `任务弹窗缺少标题关联：${modal.labelledby}`);
      ok(modal.focused === "fTitle", `打开任务弹窗后焦点应在标题输入框，实际 ${modal.focused}`);
      await ev(`document.getElementById('btnCancelTask').click()`);
      await sleep(150);
      return "三个弹窗均有 aria-labelledby；页签有 aria-selected 与方向键；焦点落在首字段";
    });

    await step("TC-E57", "保存视图连同筛选与排序一起落库，刷新后可一键回到", async () => {
      await clearBoardFilters();
      await ev(`document.querySelector('.nav-item[data-view="list"]').click()`);
      await sleep(240);

      // 造一个非默认视角：优先级筛 high + 按截止日升序
      await ev(`(() => {
        const p = document.getElementById('filterPriority');
        p.value = 'high';
        p.dispatchEvent(new Event('change', { bubbles: true }));
        return 1;
      })()`);
      await sleep(220);
      await ev(`document.querySelector('#listHead [data-sort="due"]').click()`);
      await sleep(240);
      ok((await ev(`document.querySelector('#listHead th[aria-sort="ascending"]') !== null`)) === true, "排序未切到截止日升序");

      // prompt 由 CDP 代为应答，走的是和用户完全相同的路径
      cdp.dialogReply = { accept: true, promptText: "E2E高优视图" };
      await ev(`document.getElementById('btnSaveView').click()`);
      await sleep(320);

      const saved = JSON.parse(await ev(`JSON.stringify(
        (JSON.parse(localStorage.getItem('nexusboard.v1')).savedViews) || []
      )`));
      ok(saved.length === 1, `收藏数量应为 1，实际 ${saved.length}`);
      const v = saved[0];
      ok(v.name === "E2E高优视图", `名称未落库：${v.name}`);
      ok(v.view === "list", `视图类型未落库：${v.view}`);
      ok(v.filters.priority === "high", `筛选未随视图落库：${JSON.stringify(v.filters)}`);
      ok(v.sort && v.sort.key === "due", `排序未随视图落库：${JSON.stringify(v.sort)}`);

      const ui = JSON.parse(await ev(`JSON.stringify({
        names: [...document.querySelectorAll('#savedViewList .saved-view-name')].map(n => n.textContent),
        active: !!document.querySelector('#savedViewList .saved-view-item.active'),
        current: document.querySelector('#savedViewList [aria-current="true"]')?.textContent || ''
      })`));
      ok(ui.names.includes("E2E高优视图"), `侧栏未出现条目：${JSON.stringify(ui.names)}`);
      ok(ui.active && ui.current.includes("E2E高优视图"), "与当前视角一致的条目应高亮");

      // 打乱视角 → 刷新 → 收藏仍在 → 点一下回到保存时的样子
      await clearBoardFilters();
      await ev(`document.querySelector('#listHead [data-sort="title"]').click()`);
      await sleep(220);
      await boot();
      await sleep(320);
      const afterReload = JSON.parse(await ev(`JSON.stringify(
        [...document.querySelectorAll('#savedViewList .saved-view-name')].map(n => n.textContent)
      )`));
      ok(afterReload.includes("E2E高优视图"), `刷新后收藏丢失：${JSON.stringify(afterReload)}`);

      await ev(`(() => {
        const b = [...document.querySelectorAll('#savedViewList [data-apply]')]
          .find(x => x.querySelector('.saved-view-name').textContent === 'E2E高优视图');
        b.click();
        return 1;
      })()`);
      await sleep(340);

      const restored = JSON.parse(await ev(`JSON.stringify({
        view: document.getElementById('viewTitle').textContent,
        priority: document.getElementById('filterPriority').value,
        sort: document.querySelector('#listHead th[aria-sort]:not([aria-sort="none"])')?.querySelector('[data-sort]')?.dataset.sort || '',
        priors: [...document.querySelectorAll('#listBody .list-row [data-field="priority"]')].map(s => s.value)
      })`));
      ok(restored.view === "任务列表", `未切回列表视图：${restored.view}`);
      ok(restored.priority === "high", `筛选未恢复：${restored.priority}`);
      ok(restored.sort === "due", `排序未恢复：${restored.sort}`);
      ok(restored.priors.length > 0 && restored.priors.every((p) => p === "high"), `列表内容未按视图过滤：${JSON.stringify(restored.priors)}`);
      await cdp.shot("16-saved-views.png");
      return `视图 ${v.view} · 筛选 ${v.filters.priority} · 排序 ${v.sort.key}，刷新后仍可一键回到`;
    });

    await step("TC-E58", "筛选条件刷新后保持，顶栏提示可一键清除，删除视图同步落库", async () => {
      await ev(`document.querySelector('.nav-item[data-view="board"]').click()`);
      await sleep(220);
      await clearBoardFilters();

      // 造一条独有任务，让「筛选后只剩一条」成为确定断言
      await ev(`document.getElementById('btnNewTask').click()`);
      await ev(`(() => {
        const g = (id) => document.getElementById(id);
        g('fTitle').value = 'E2E视角样本';
        g('fTags').value = 'e2eview';
        g('taskForm').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
        return 1;
      })()`);
      await sleep(340);

      await ev(`(() => {
        const s = document.getElementById('searchInput');
        s.value = 'E2E视角样本';
        s.dispatchEvent(new Event('input', { bubbles: true }));
        return 1;
      })()`);
      await sleep(560); // 等筛选防抖（400ms）落盘

      const persisted = JSON.parse(await ev(`JSON.stringify(
        (JSON.parse(localStorage.getItem('nexusboard.v1')).filters) || {}
      )`));
      ok(persisted.search === "E2E视角样本", `筛选未写入快照：${JSON.stringify(persisted)}`);

      await boot();
      await sleep(360);
      const restored = JSON.parse(await ev(`JSON.stringify({
        search: document.getElementById('searchInput').value,
        cards: [...document.querySelectorAll('#board .card .card-title')].map(n => n.textContent),
        chipHidden: document.getElementById('filterChip').hidden,
        chipText: document.getElementById('filterChipText').textContent
      })`));
      ok(restored.search === "E2E视角样本", `刷新后搜索词丢失：${restored.search}`);
      ok(restored.cards.length === 1 && restored.cards[0] === "E2E视角样本", `刷新后结果未按筛选过滤：${JSON.stringify(restored.cards)}`);
      ok(restored.chipHidden === false, "筛选提示应可见");
      ok(restored.chipText.includes("E2E视角样本"), `提示文案未带筛选摘要：${restored.chipText}`);

      await ev(`document.getElementById('filterChip').click()`);
      await sleep(280);
      const cleared = JSON.parse(await ev(`JSON.stringify({
        search: document.getElementById('searchInput').value,
        chipHidden: document.getElementById('filterChip').hidden,
        cards: document.querySelectorAll('#board .card').length
      })`));
      ok(cleared.search === "" && cleared.chipHidden === true, `点击提示未清空筛选：${JSON.stringify(cleared)}`);
      ok(cleared.cards > 1, `清空筛选后应恢复全量：${cleared.cards}`);

      // 删除上一条用例留下的收藏，确认界面与存储同时消失
      ok((await ev(`document.querySelectorAll('#savedViewList .saved-view-item').length`)) >= 1, "没有可删除的收藏条目");
      await ev(`(() => {
        const n = [...document.querySelectorAll('#savedViewList .saved-view-name')]
          .find(x => x.textContent === 'E2E高优视图');
        n.closest('.saved-view-item').querySelector('[data-remove]').click();
        return 1;
      })()`);
      await sleep(320);
      const afterDel = JSON.parse(await ev(`JSON.stringify({
        names: [...document.querySelectorAll('#savedViewList .saved-view-name')].map(n => n.textContent),
        stored: ((JSON.parse(localStorage.getItem('nexusboard.v1')).savedViews) || []).map(v => v.name)
      })`));
      ok(!afterDel.names.includes("E2E高优视图"), `界面仍显示已删除条目：${JSON.stringify(afterDel.names)}`);
      ok(!afterDel.stored.includes("E2E高优视图"), `存储里仍有已删除条目：${JSON.stringify(afterDel.stored)}`);
      return "筛选落盘并跨刷新保持，提示可一键清除，删除视图同步到快照";
    });

    await step("TC-E59", "保存视图在 IndexedDB 数据源下上传、跨刷新保持并同步删除", async () => {
      // 起点干净：清掉历史收藏，避免累计到上限后新条目被拒
      await ev(`(()=>{const s=JSON.parse(localStorage.getItem('nexusboard.v1'));s.savedViews=[];localStorage.setItem('nexusboard.v1',JSON.stringify(s));return 1})()`);
      await boot();
      await sleep(320);

      await ev(`document.getElementById('btnDataSource').click()`);
      await sleep(240);
      await ev(`document.querySelector('.ds-type[data-ds="indexeddb"]').click()`);
      await sleep(180);
      await ev(`document.getElementById('dsPush').click()`);
      await sleep(1000);
      ok((await ev(`document.getElementById('dsBadge').textContent`)).includes("IndexedDB"), "未切到 IndexedDB");
      await ev(`document.getElementById('dataSourceModal').close()`);
      await sleep(160);

      await ev(`document.querySelector('.nav-item[data-view="list"]').click()`);
      await sleep(260);
      await ev(`(()=>{const p=document.getElementById('filterPriority');p.value='high';p.dispatchEvent(new Event('change',{bubbles:true}));return 1})()`);
      await sleep(260);

      cdp.dialogReply = { accept: true, promptText: "IDB视角" };
      await ev(`document.getElementById('btnSaveViewSide').click()`);
      await sleep(1500); // 400ms 同步防抖 + IndexedDB 写入
      const idbViews = JSON.parse(await ev(`(async()=>{
        const db = await new Promise((res, rej) => {
          const q = indexedDB.open('nexusboard', 1);
          q.onsuccess = () => res(q.result);
          q.onerror = () => rej(q.error);
        });
        const v = await new Promise((res, rej) => {
          const t = db.transaction('kv','readonly').objectStore('kv').get('state');
          t.onsuccess = () => res(t.result);
          t.onerror = () => rej(t.error);
        });
        return JSON.stringify((v && v.savedViews) || []);
      })()`));
      ok(idbViews.length === 1 && idbViews[0].name === "IDB视角", `IndexedDB 里没有这条视图：${JSON.stringify(idbViews)}`);
      ok(idbViews[0].filters?.priority === "high", `视图里的筛选没写进 IndexedDB：${JSON.stringify(idbViews[0].filters)}`);
      ok(idbViews[0].view === "list", `视图类型没写进 IndexedDB：${idbViews[0].view}`);

      // 刷新：从 IndexedDB 载入业务数据，本机的筛选视角不能被远端的空 filters 顶掉
      await boot();
      await sleep(560);
      const afterReload = JSON.parse(await ev(`JSON.stringify({
        names: [...document.querySelectorAll('#savedViewList .saved-view-name')].map(n => n.textContent),
        badge: document.getElementById('dsBadge').textContent,
        priority: document.getElementById('filterPriority').value,
        chipHidden: document.getElementById('filterChip').hidden
      })`));
      ok(afterReload.badge.includes("IndexedDB"), `刷新后数据源回退：${afterReload.badge}`);
      ok(afterReload.names.includes("IDB视角"), `刷新后收藏丢失：${JSON.stringify(afterReload.names)}`);
      ok(afterReload.priority === "high", `IndexedDB 载入后筛选被远端覆盖：${afterReload.priority}`);
      ok(afterReload.chipHidden === false, "筛选提示应保留");

      await ev(`(()=>{
        const b = [...document.querySelectorAll('#savedViewList [data-apply]')]
          .find(x => x.querySelector('.saved-view-name').textContent === 'IDB视角');
        b.click();
        return 1;
      })()`);
      await sleep(420);
      const applied = JSON.parse(await ev(`JSON.stringify({
        view: document.getElementById('viewTitle').textContent,
        priority: document.getElementById('filterPriority').value,
        rows: document.querySelectorAll('#listBody .list-row').length
      })`));
      ok(applied.view === "任务列表" && applied.priority === "high", `应用收藏失败：${JSON.stringify(applied)}`);
      ok(applied.rows > 0, "应用收藏后列表为空");

      // 删除同样要落到 IndexedDB
      await ev(`(()=>{
        const n = [...document.querySelectorAll('#savedViewList .saved-view-name')]
          .find(x => x.textContent === 'IDB视角');
        n.closest('.saved-view-item').querySelector('[data-remove]').click();
        return 1;
      })()`);
      await sleep(1600);
      const idbAfterDel = JSON.parse(await ev(`(async()=>{
        const db = await new Promise((res, rej) => {
          const q = indexedDB.open('nexusboard', 1);
          q.onsuccess = () => res(q.result);
          q.onerror = () => rej(q.error);
        });
        const v = await new Promise((res, rej) => {
          const t = db.transaction('kv','readonly').objectStore('kv').get('state');
          t.onsuccess = () => res(t.result);
          t.onerror = () => rej(t.error);
        });
        return JSON.stringify((v && v.savedViews) || []);
      })()`));
      ok(idbAfterDel.length === 0, `删除未同步到 IndexedDB：${JSON.stringify(idbAfterDel)}`);

      await ev(`document.getElementById('btnDataSource').click()`);
      await sleep(220);
      await ev(`document.querySelector('.ds-type[data-ds="local"]').click()`);
      await sleep(160);
      await ev(`document.getElementById('dsPush').click()`);
      await sleep(800);
      ok((await ev(`document.getElementById('dsBadge').textContent`)).includes("浏览器本地"), "未切回本地");
      await ev(`document.getElementById('dataSourceModal').close()`);
      return "IndexedDB 上传、刷新载入、应用与删除均与界面同步";
    });

    await step("TC-E60", "保存视图经 REST 同步，远端新增可拉取，筛选不写进远端", async () => {
      let store = null;
      const mock = http.createServer((req, res) => {
        res.setHeader("Access-Control-Allow-Origin", "*");
        res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization, Accept");
        res.setHeader("Access-Control-Allow-Methods", "GET, PUT, OPTIONS");
        if (req.method === "OPTIONS") { res.writeHead(204).end(); return; }
        if (req.method === "GET") {
          if (!store) { res.writeHead(404).end("{}"); return; }
          res.writeHead(200, { "Content-Type": "application/json" }).end(JSON.stringify(store));
          return;
        }
        if (req.method === "PUT") {
          let body = "";
          req.on("data", (c) => { body += c; });
          req.on("end", () => {
            try {
              store = JSON.parse(body);
              res.writeHead(200, { "Content-Type": "application/json" }).end('{"ok":true}');
            } catch {
              res.writeHead(400).end("bad json");
            }
          });
          return;
        }
        res.writeHead(405).end();
      });
      await new Promise((r) => mock.listen(0, "127.0.0.1", r));
      const base = `http://127.0.0.1:${mock.address().port}/state`;
      try {
        await ev(`document.getElementById('btnDataSource').click()`);
        await sleep(220);
        await ev(`document.querySelector('.ds-type[data-ds="rest"]').click()`);
        await sleep(180);
        await ev(`document.querySelector('#dsFields [data-field="baseUrl"]').value=${JSON.stringify(base)}`);
        await ev(`document.getElementById('dsPush').click()`);
        await sleep(1000);
        ok((await ev(`document.getElementById('dsBadge').textContent`)).includes("REST"), "未切到 REST");
        await ev(`document.getElementById('dataSourceModal').close()`);
        await sleep(160);

        // 本机先设一个明确的筛选视角，稍后验证它不会被远端的 filters 顶掉
        await ev(`(()=>{const s=document.getElementById('searchInput');s.value='本机视角';s.dispatchEvent(new Event('input',{bubbles:true}));return 1})()`);
        await sleep(560);

        cdp.dialogReply = { accept: true, promptText: "REST视角" };
        await ev(`document.getElementById('btnSaveViewSide').click()`);
        await sleep(1600);

        ok(store && store.state, "REST 端没收到数据");
        const restViews = store.state.savedViews || [];
        ok(restViews.length === 1 && restViews[0].name === "REST视角", `REST 端未收到视图：${JSON.stringify(restViews)}`);
        ok(restViews[0].filters?.search === "本机视角", `视图里的筛选没写进 REST：${JSON.stringify(restViews[0].filters)}`);
        // 筛选本身不进远端（D-24）：远端快照里根本不该出现 filters 字段
        ok(store.state.filters === undefined, `筛选被推到了远端：${JSON.stringify(store.state.filters)}`);

        // 模拟另一台设备：远端多一条视图，且远端的 filters 是别人的视角
        store.state.savedViews.push({
          id: "v-remote-1", name: "远端加的更急", view: "board",
          filters: { search: "", priority: "urgent", tag: "", mine: false },
          sort: { key: "due", dir: "desc" }, createdAt: Date.now(),
        });
        store.state.filters = { search: "别人的搜索词", priority: "low", tag: "", mine: false };

        await ev(`document.getElementById('dsPull').click()`);
        await sleep(700);
        await ev(`document.getElementById('dsPullConfirm').click()`);
        await sleep(1500);
        const pulled = JSON.parse(await ev(`JSON.stringify({
          names: [...document.querySelectorAll('#savedViewList .saved-view-name')].map(n => n.textContent),
          search: document.getElementById('searchInput').value,
          chip: document.getElementById('filterChipText').textContent
        })`));
        ok(pulled.names.includes("远端加的更急"), `未拉取远端新增的视图：${JSON.stringify(pulled.names)}`);
        ok(pulled.names.includes("REST视角"), `本地视图被远端整体覆盖：${JSON.stringify(pulled.names)}`);
        ok(pulled.search === "本机视角", `拉取远端后本机筛选被覆盖：${pulled.search}`);
        ok(pulled.chip.includes("本机视角"), `筛选提示未保留：${pulled.chip}`);

        await ev(`document.querySelector('.ds-type[data-ds="local"]').click()`);
        await sleep(160);
        await ev(`document.getElementById('dsPush').click()`);
        await sleep(800);
        ok((await ev(`document.getElementById('dsBadge').textContent`)).includes("浏览器本地"), "未切回本地");
        await ev(`document.getElementById('dataSourceModal').close()`);
        return "REST 上传 / 拉取新增视图正常，远端 filters 未污染本机视角";
      } finally {
        mock.close();
      }
    });

    await step("TC-E61", "侧栏与顶栏按钮点击有可见反馈，反馈自动清理且不影响原有功能", async () => {
      await ev(`document.querySelector('.nav-item[data-view="board"]').click()`);
      await sleep(240);

      // ① 底部工具：切主题。反馈必须是真实 DOM 变化，同时原功能照常
      const themeBefore = await ev(`document.documentElement.dataset.theme`);
      await ev(`document.getElementById('btnTheme').click()`);
      await sleep(90);
      const tap = JSON.parse(await ev(`JSON.stringify({
        pressed: document.getElementById('btnTheme').classList.contains('tap-once'),
        ripple: document.querySelectorAll('#btnTheme .tap-ripple').length,
        theme: document.documentElement.dataset.theme,
        toasts: [...document.querySelectorAll('#toastBox .toast')].map(t => t.textContent)
      })`));
      ok(tap.pressed, "按下后没有按压态");
      ok(tap.ripple === 1, `涟漪节点数量异常：${tap.ripple}`);
      ok(tap.theme !== themeBefore, `主题未切换：${themeBefore} → ${tap.theme}`);
      ok(tap.toasts.some((t) => t.includes("已切换到")), `切换主题无文字提示：${JSON.stringify(tap.toasts)}`);

      // ② 反馈是一次性的：620ms 后自己摘掉，不在 DOM 里越积越多
      await sleep(780);
      const cleaned = JSON.parse(await ev(`JSON.stringify({
        ripple: document.querySelectorAll('.tap-ripple').length,
        pressed: document.querySelectorAll('.tap-once').length
      })`));
      ok(cleaned.ripple === 0 && cleaned.pressed === 0, `反馈未自动清理：${JSON.stringify(cleaned)}`);

      // ③ 导航项：有反馈，且视图真的切了（证明反馈层没劫持 handler）
      await ev(`document.querySelector('.nav-item[data-view="calendar"]').click()`);
      await sleep(90);
      const nav = JSON.parse(await ev(`JSON.stringify({
        ripple: !!document.querySelector('.nav-item[data-view="calendar"] .tap-ripple'),
        pressed: document.querySelector('.nav-item[data-view="calendar"]').classList.contains('tap-once'),
        title: document.getElementById('viewTitle').textContent,
        active: document.querySelector('.nav-item[data-view="calendar"]').classList.contains('active')
      })`));
      ok(nav.ripple && nav.pressed, `导航项点击无反馈：${JSON.stringify(nav)}`);
      ok(nav.title === "日历视图" && nav.active, `导航未真正切换：${JSON.stringify(nav)}`);

      // ④ 连点不叠加涟漪：同一时刻最多一个圆（连切两次，最终回到连点前的主题）
      await sleep(760);
      const themeBeforeDouble = await ev(`document.documentElement.dataset.theme`);
      const themeSeq = [];
      for (let i = 0; i < 2; i += 1) {
        await ev(`document.getElementById('btnTheme').click()`);
        themeSeq.push(await ev(`document.documentElement.dataset.theme`));
      }
      const doubleTap = await ev(`document.querySelectorAll('#btnTheme .tap-ripple').length`);
      ok(doubleTap === 1, `连点后涟漪叠加成 ${doubleTap} 个`);
      ok(themeSeq[0] !== themeBeforeDouble && themeSeq[1] === themeBeforeDouble,
        `连点两次未回到连点前的主题：${themeBeforeDouble} → ${themeSeq.join(" → ")}`);

      // ⑤ 侧栏「新建项目」：反馈照常，取消则一个字段都不写
      await sleep(700);
      const projBefore = await ev(`document.querySelectorAll('#projectList li').length`);
      cdp.dialogReply = { accept: false, promptText: "" };
      await ev(`document.getElementById('btnAddProject').click()`);
      await sleep(120);
      const addProj = JSON.parse(await ev(`JSON.stringify({
        ripple: !!document.querySelector('#btnAddProject .tap-ripple'),
        count: document.querySelectorAll('#projectList li').length
      })`));
      ok(addProj.ripple, "侧栏「新建项目」点击无反馈");
      ok(addProj.count === projBefore, `取消后仍新增了项目：${projBefore} → ${addProj.count}`);
      cdp.dialogReply = { accept: true, promptText: "" };
      await sleep(700);

      // 把主题还回用例开始前的样子，别把一键换肤留给后续
      if ((await ev(`document.documentElement.dataset.theme`)) !== themeBefore) {
        await ev(`document.getElementById('btnTheme').click()`);
        await sleep(220);
      }

      // 回到看板，不给后续用例留视角
      await ev(`document.querySelector('.nav-item[data-view="board"]').click()`);
      await sleep(200);
      return "按压态 / 涟漪 / 文字提示三层反馈均落在 DOM，620ms 内自清，原功能无回归";
    });

    await step("TC-E62", "看板与列表的入场动效只在进入视图时播放，重绘不复播", async () => {
      await sleep(900); // 等上一个用例的临时类名散干净
      // ⓪ 环境光必须在内容之下：没有这条，色雾会盖住整个界面
      const layers = JSON.parse(await ev(`(()=>{
        const app = getComputedStyle(document.getElementById('app'));
        const glow = getComputedStyle(document.body, '::before');
        return JSON.stringify({ pos: app.position, z: app.zIndex, blur: glow.filter, opacity: glow.opacity });
      })()`));
      ok(layers.pos === "relative" && Number(layers.z) >= 1, `内容层没有压在环境光之上：${JSON.stringify(layers)}`);
      ok(/blur/.test(layers.blur), `环境光没有模糊处理，会变成硬边色块：${layers.blur}`);
      // 前面的用例可能留下筛选：先清干净，否则看板是空的，动效无从观察
      await ev(`(()=>{const s=document.getElementById('searchInput');s.value='';s.dispatchEvent(new Event('input',{bubbles:true}));const p=document.getElementById('filterPriority');p.value='';p.dispatchEvent(new Event('change',{bubbles:true}));const t=document.getElementById('filterTag');t.value='';t.dispatchEvent(new Event('change',{bubbles:true}));const m=document.getElementById('filterMine');m.checked=false;m.dispatchEvent(new Event('change',{bubbles:true}));return 1})()`);
      await sleep(200);
      // ① 进入看板：列有入场动画、卡片按位置错峰、标题从左滑入
      const entering = JSON.parse(await ev(`(()=>{
        document.querySelector('.nav-item[data-view="board"]').click();
        const delays = [...document.querySelectorAll('#board .card')]
          .map((c) => getComputedStyle(c).animationDelay);
        return JSON.stringify({
          boardCls: document.getElementById('board').classList.contains('board-anim'),
          colAnim: getComputedStyle(document.querySelector('#board .column')).animationName,
          cardAnim: getComputedStyle(document.querySelector('#board .card') || document.body).animationName,
          cards: document.querySelectorAll('#board .card').length,
          delayKinds: [...new Set(delays)].length,
          titleCls: document.getElementById('viewTitle').classList.contains('title-in')
        });
      })()`));
      ok(entering.cards > 0, "看板没有卡片，动效断言不成立（可能是筛选未清干净）");
      ok(entering.boardCls, "进入看板时没有挂上入场类名");
      ok(entering.colAnim === "columnIn", `列入场动画缺失：${entering.colAnim}`);
      ok(entering.cardAnim === "cardIn", `卡片入场动画缺失：${entering.cardAnim}`);
      ok(entering.delayKinds > 1, `卡片没有错峰延迟，全部同一时刻出现：${entering.delayKinds} 种`);
      ok(entering.titleCls, "切换视图时标题没有滑入");

      // ② 900ms 后类名摘除，动画不再残留（否则拖拽的 rotate/scale 会被 fill 状态压死）
      await sleep(1000);
      const settled = JSON.parse(await ev(`JSON.stringify({
        boardCls: document.getElementById('board').classList.contains('board-anim'),
        colAnim: getComputedStyle(document.querySelector('#board .column')).animationName
      })`));
      ok(!settled.boardCls, "入场类名没有自清，之后每次重绘都会重播");
      ok(settled.colAnim === "none", `动画结束后仍保留 animation-name：${settled.colAnim}`);

      // ③ 触发一次重绘（筛选输入）：不得重播入场
      const reRender = JSON.parse(await ev(`(()=>{
        const s = document.getElementById('searchInput');
        s.value = '__nope__';
        s.dispatchEvent(new Event('input', { bubbles: true }));
        const anim = getComputedStyle(document.querySelector('#board .column')).animationName;
        const cards = document.querySelectorAll('#board .card').length;
        s.value = '';
        s.dispatchEvent(new Event('input', { bubbles: true }));
        return JSON.stringify({ anim, cards });
      })()`));
      ok(reRender.anim === "none", `筛选重绘时看板重播了入场动画：${reRender.anim}`);
      ok(reRender.cards === 0, `筛选没有生效，重绘验证不成立：仍有 ${reRender.cards} 张卡片`);

      // ④ 列表：行入场有错峰，进入后同样自清
      const listEnter = JSON.parse(await ev(`(()=>{
        document.querySelector('.nav-item[data-view="list"]').click();
        const rows = [...document.querySelectorAll('#view-list .list-row')];
        return JSON.stringify({
          cls: document.getElementById('view-list').classList.contains('list-anim'),
          anim: rows.length ? getComputedStyle(rows[0]).animationName : 'no-rows',
          delayKinds: [...new Set(rows.map((r) => getComputedStyle(r).animationDelay))].length,
          rows: rows.length
        });
      })()`));
      ok(listEnter.rows > 0, "列表没有渲染出任务行，动效无从验证");
      ok(listEnter.cls && listEnter.anim === "rowIn", `列表行入场动画缺失：${JSON.stringify(listEnter)}`);
      ok(listEnter.delayKinds > 1, `列表行没有错峰：${listEnter.delayKinds} 种延迟`);
      await sleep(900);
      ok((await ev(`document.getElementById('view-list').classList.contains('list-anim')`)) === false,
        "列表入场类名没有自清");

      // 回到看板，不给后续用例留视角
      await ev(`document.querySelector('.nav-item[data-view="board"]').click()`);
      await sleep(400);
      return "进入看板/列表各有一次错峰入场，900ms 内自清，筛选重绘不再复播";
    });

    await step("TC-E63", "仪表盘数字滚动与图表揭开，减少动效时直接落位", async () => {
      // 先拿到稳定后的目标值
      await ev(`document.querySelector('.nav-item[data-view="dashboard"]').click()`);
      await sleep(1100);
      const target = Number(await ev(`document.getElementById('statTotal').textContent`));
      ok(Number.isFinite(target), "统计值不是数字，仪表盘可能没渲染");

      // 离开再进入：同一个 eval 里点击并读状态，避开 CDP 往返造成的采样延迟
      await ev(`document.querySelector('.nav-item[data-view="board"]').click()`);
      await sleep(700);
      const mid = JSON.parse(await ev(`(()=>{
        document.querySelector('.nav-item[data-view="dashboard"]').click();
        const status = getComputedStyle(document.getElementById('chartStatus'));
        return JSON.stringify({
          text: document.getElementById('statTotal').textContent,
          count: document.getElementById('statTotal').dataset.count,
          anim: status.animationName,
          dash: document.getElementById('view-dashboard').classList.contains('dash-anim')
        });
      })()`));
      ok(mid.dash, "仪表盘入场类名缺失");
      ok(mid.count === "running", `数字没有滚动过程，状态为 ${mid.count}（值 ${mid.text}）`);
      if (target > 3) ok(Number(mid.text) < target, `数字一步到位，没有补间：${mid.text} / ${target}`);
      ok(mid.anim === "chartSpin", `环形图没有按圆形语义入场：${mid.anim}`);

      // 圆环按进度重画（不是挂遮罩）：延迟一帧再读进度，确认它在补间而不是一帧画完
      await sleep(200);
      const ring = JSON.parse(await ev(`JSON.stringify({
        p: document.getElementById('chartStatus').dataset.ringProgress,
        q: document.getElementById('chartCompletion').dataset.ringProgress
      })`));
      const rp = parseFloat(ring.p) || 0;
      ok(rp > 0 && rp < 1, `圆环没有补间过程，读到 progress=${ring.p}`);
      ok(parseFloat(ring.q) > 0 && parseFloat(ring.q) < 1, `进度环没有补间过程：${ring.q}`);

      // 结束态：值到位、状态复位、遮罩旋满整圈
      await sleep(1000);
      const end = JSON.parse(await ev(`(()=>{
        const status = getComputedStyle(document.getElementById('chartStatus'));
        return JSON.stringify({
          text: document.getElementById('statTotal').textContent,
          count: document.getElementById('statTotal').dataset.count,
          opacity: status.opacity,
          ring: document.getElementById('chartStatus').dataset.ringProgress
        });
      })()`));
      ok(Number(end.text) === target, `滚动结束后数字不对：${end.text} ≠ ${target}`);
      ok(end.count === "done" && Number(end.opacity) === 1,
        `动画没有收尾：${JSON.stringify(end)}`);
      ok(end.ring === "1", `圆环没有落到终态，会留下缺口：progress=${end.ring || "(空)"}`);

      // 系统要求减少动效：数字直接落位、动画时长被压到 0.01ms
      await cdp.send("Emulation.setEmulatedMedia", {
        features: [{ name: "prefers-reduced-motion", value: "reduce" }],
      });
      await sleep(120);
      const reduced = JSON.parse(await ev(`(()=>{
        document.querySelector('.nav-item[data-view="board"]').click();
        document.querySelector('.nav-item[data-view="dashboard"]').click();
        const card = document.querySelector('#view-dashboard .stat-card');
        return JSON.stringify({
          text: document.getElementById('statTotal').textContent,
          count: document.getElementById('statTotal').dataset.count,
          duration: getComputedStyle(card).animationDuration
        });
      })()`));
      ok(Number(reduced.text) === target && reduced.count === "done",
        `减少动效下数字仍在滚动：${JSON.stringify(reduced)}`);
      ok(parseFloat(reduced.duration) <= 0.01,
        `减少动效下动画时长没有归零：${reduced.duration}`);

      // 复位媒体模拟，否则后面所有用例都在「减少动效」下跑
      await cdp.send("Emulation.setEmulatedMedia", { features: [] });
      await ev(`document.querySelector('.nav-item[data-view="board"]').click()`);
      await sleep(300);
      return `统计值 0→${target} 滚动重现，圆环按进度重画，减少动效时直接落位`;
    });

    await step("TC-E64", "每张图按自身形状入场：折线向右、竖柱向上、横条外推、饼图逆时针、进度环顺时针、矩阵斜扫", async () => {
      await sleep(400);
      // 类型 → 动画名：改 keyframes 名字时两边要一起改，否则这里直接报出来
      const EXPECT = { sweep: "chartSweep", rise: "chartRise", grow: "chartGrow", spin: "chartSpin", grid: "chartGrid" };
      const entering = JSON.parse(await ev(`(()=>{
        document.querySelector('.nav-item[data-view="board"]').click();
        document.querySelector('.nav-item[data-view="dashboard"]').click();
        const charts = {};
        document.querySelectorAll('#view-dashboard canvas').forEach((c) => {
          const cs = getComputedStyle(c);
          charts[c.id] = { kind: c.dataset.chartAnim || '', name: cs.animationName, delay: parseFloat(cs.animationDelay) || 0 };
        });
        const cards = [...document.querySelectorAll('#view-dashboard .chart-card')]
          .map((c) => getComputedStyle(c).animationName);
        // 方向不能只靠动画名推断：把各类动画钉在 260ms，读真实的裁剪矩形。
        // 必须在这时候做——动画跑完后 getAnimations() 里已经拿不到它了。
        const pin = (id) => {
          const el = document.getElementById(id);
          const a = el.getAnimations()[0];
          if (a) { a.pause(); a.currentTime = 260; }
          return getComputedStyle(el).clipPath;
        };
        const shapes = {
          rise: pin('chartCycle'),
          grow: pin('chartPriority'),
          trend: pin('chartTrend'),
          grid: pin('chartHeatmap')
        };
        // 读完立刻放行，否则后面的角度采样会停在原地
        document.querySelectorAll('#view-dashboard canvas').forEach((c) => {
          const a = c.getAnimations()[0];
          if (a) a.play();
        });
        return JSON.stringify({
          charts,
          shapes,
          cardNames: [...new Set(cards)],
          cardCount: cards.length
        });
      })()`));

      const ids = Object.keys(entering.charts);
      ok(ids.length === 13, `仪表盘图表数量变了（${ids.length}），新图可能没标 data-chart-anim`);
      const untyped = ids.filter((id) => !entering.charts[id].kind);
      ok(!untyped.length, `这些图没有标注形状，不会参与入场：${untyped.join(", ")}`);

      const wrong = Object.entries(entering.charts)
        .filter(([, v]) => EXPECT[v.kind] !== v.name)
        .map(([id, v]) => `${id}:${v.kind || "无"}→${v.name}`);
      ok(!wrong.length, `图形与动效方向不匹配：${wrong.join(", ")}`);

      const kinds = new Set(Object.values(entering.charts).map((v) => v.kind));
      ok(kinds.size === 5, `动效类型不够丰富，只有 ${[...kinds].join("/")}`);
      const names = new Set(Object.values(entering.charts).map((v) => v.name));
      ok(names.size === 5, `多张不同类型的图用了同一个动画：${[...names].join("/")}`);

      const delays = new Set(Object.values(entering.charts).map((v) => v.delay));
      ok(delays.size >= 4, `图表没有错峰，只有 ${delays.size} 种延迟，会一起蹦出来`);
      ok(entering.cardCount >= 9 && entering.cardNames.length === 1 && entering.cardNames[0] === "cardIn",
        `图表盒子本身没有独立入场：${entering.cardCount} 个盒子 / ${entering.cardNames.join("/")}`);

      // 两个圆环不是「给画布盖遮罩」，而是按进度重画（js/app.js · animateRing）：
      // 遮罩里的圆心与豁免半径写的是 CSS 像素，圆环却画在位图上再被 width:100% 缩放，
      // 卡片一窄就整圈被豁免（动画看不出）或啃掉一圈边。所以这里不再读遮罩字符串，
      // 直接采画布像素：底环该完整就完整，扇形该往哪个方向展开就往哪个方向。
      const SAMPLE = `(() => {
        const read = (cv, cx, cy, r, deg) => {
          const d = cv.getContext('2d').getImageData(
            Math.round(cx + r * Math.cos(deg * Math.PI / 180)),
            Math.round(cy + r * Math.sin(deg * Math.PI / 180)), 1, 1).data;
          return d[3] === 0 ? 'clear' : [d[0], d[1], d[2]].join(',');
        };
        const st = document.getElementById('chartStatus');
        const co = document.getElementById('chartCompletion');
        const stW = st.width - 132, stR = Math.min(st.height / 2 - 28, stW / 2 - 20);
        const stMid = (stR + (stR - 26)) / 2;
        const coR = 86;
        // 9 点是 30% 进度环永远走不到的位置，颜色就是底环色（两张图共用 --panel-3）
        const track = read(co, co.width / 2, co.height / 2, coR, 180);
        return JSON.stringify({
          stP: st.dataset.ringProgress || '', coP: co.dataset.ringProgress || '', track,
          status: { cw: read(st, stW / 2, st.height / 2, stMid, -90 + 20), ccw: read(st, stW / 2, st.height / 2, stMid, -90 - 20) },
          completion: { cw: read(co, co.width / 2, co.height / 2, coR, -90 + 20), ccw: read(co, co.width / 2, co.height / 2, coR, -90 - 20) }
        });
      })()`;
      const arcSpan = `(() => {
        const co = document.getElementById('chartCompletion');
        const ctx = co.getContext('2d');
        const cx = co.width / 2, cy = co.height / 2;
        // 9 点位置恒为底环，拿它当「未着色」的参照
        const ref = Array.from(ctx.getImageData(Math.round(cx), Math.round(cy + 86), 1, 1).data);
        let last = 0;
        for (let d = 2; d < 360; d += 2) {
          const a = (-90 + d) * Math.PI / 180;
          const px = ctx.getImageData(Math.round(cx + 86 * Math.cos(a)), Math.round(cy + 86 * Math.sin(a)), 1, 1).data;
          if (Math.abs(px[0] - ref[0]) + Math.abs(px[1] - ref[1]) + Math.abs(px[2] - ref[2]) < 12) break;
          last = d;
        }
        return last;
      })()`;

      // 重新播一次入场，趁中途采样
      await ev(`(() => {
        document.querySelector('.nav-item[data-view="board"]').click();
        document.querySelector('.nav-item[data-view="dashboard"]').click();
      })()`);
      await sleep(240);
      const mid = JSON.parse(await ev(SAMPLE));
      const spanMid = await ev(arcSpan);

      const stP = parseFloat(mid.stP) || 0;
      ok(stP > 0 && stP < 1, `圆环没有走补间（progress=${mid.stP}），可能一帧画完了`);
      ok(mid.completion.ccw === mid.track,
        `进度环的底环被啃掉一角（12 点逆时针侧读出 ${mid.completion.ccw}），动画不该切底环`);
      ok(mid.status.ccw !== mid.track,
        `状态分布没有从 12 点逆时针展开（逆时针侧仍是底环 ${mid.status.ccw}）`);
      ok(mid.status.cw === mid.track,
        `状态分布是顺时针在展开（顺时针侧已上色 ${mid.status.cw}），方向反了`);

      await sleep(1000);
      const end = JSON.parse(await ev(SAMPLE));
      const spanEnd = await ev(arcSpan);
      ok(end.stP === "1" && end.coP === "1", `动画结束时没有落到终态：${end.stP} / ${end.coP}`);
      ok(end.status.cw !== end.track, `动画结束后状态分布仍有空缺（${end.status.cw}）`);
      ok(end.completion.ccw === end.track, `动画结束后进度环的底环不完整（${end.completion.ccw}）`);
      ok(spanEnd > spanMid + 8,
        `进度弧没有「长出来」的过程：中途 ${spanMid}°，结束 ${spanEnd}°`);

      // 方向：用进入瞬间钉住的裁剪矩形判读（见上面的 shapes 采样）
      const shapes = entering.shapes;
      const insetBox = (value) => {
        const m = /^inset\((.+)\)$/.exec(String(value).trim());
        if (!m) return null;
        const n = m[1].trim().split(/\s+/).map((v) => parseFloat(v));
        if (n.length === 2) return { top: n[0], right: n[1], bottom: n[0], left: n[1] };
        if (n.length === 3) return { top: n[0], right: n[1], bottom: n[2], left: n[1] };
        return { top: n[0], right: n[1], bottom: n[2], left: n[3] };
      };
      const riseBox = insetBox(shapes.rise);
      ok(riseBox && riseBox.top > 2 && riseBox.right === 0 && riseBox.bottom === 0 && riseBox.left === 0,
        `柱状图不是「从基线向上长」，裁剪矩形为 ${shapes.rise}`);
      const growBox = insetBox(shapes.grow);
      ok(growBox && growBox.right > 2 && growBox.top === 0 && growBox.bottom === 0 && growBox.left === 0,
        `横条不是「从起点向右推」，裁剪矩形为 ${shapes.grow}`);
      const sweepBox = insetBox(shapes.trend);
      ok(sweepBox && sweepBox.right > 2 && sweepBox.left === 0 && sweepBox.top < 0 && sweepBox.bottom < 0,
        `折线不是「从左向右画出」，裁剪矩形为 ${shapes.trend}`);
      ok(/^polygon\(/.test(String(shapes.grid).trim()) && /-\d/.test(shapes.grid),
        `热力矩阵不是「斜向扫入」，裁剪形状为 ${shapes.grid}`);

      await ev(`document.querySelector('.nav-item[data-view="board"]').click()`);
      await sleep(250);
      return `13 张图分 5 类方向（折线右移 / 竖柱上升 / 横条外推 / 饼图逆时针 / 进度环顺时针且底环完整 / 矩阵斜扫），延迟 ${delays.size} 档错峰，像素采样核对`;
    });

    await step("TC-E65", "侧栏不会因为悬停位移冒出横向拖动条", async () => {
      // .side-scroll 是 overflow-y:auto，按规范 overflow-x 也会被算成 auto，
      // 只要内部多出 1px 横向溢出，这一栏底部就会长出一条横向滚动条——
      // 它会顶在用户卡片上方，看起来像「账号模块被压住了」。
      const probe = `(() => {
        const sc = document.querySelector('.side-scroll');
        return JSON.stringify({
          sw: sc.scrollWidth, cw: sc.clientWidth,
          ovx: getComputedStyle(sc).overflowX
        });
      })()`;
      const before = JSON.parse(await ev(probe));
      ok(before.ovx === "hidden", `侧栏滚动容器的 overflow-x 不是 hidden：${before.ovx}`);
      ok(before.sw <= before.cw, `静止状态就有横向溢出：${before.sw} > ${before.cw}`);

      // 悬停到导航项上：位移只该作用在图标与文字，不该把按钮撑宽
      const box = JSON.parse(await ev(`(() => {
        const r = document.querySelector('.nav-item[data-view="team"]').getBoundingClientRect();
        return JSON.stringify({ x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2) });
      })()`));
      await cdp.send("Input.dispatchMouseEvent", { type: "mouseMoved", x: box.x, y: box.y });
      await sleep(320);
      const after = JSON.parse(await ev(probe));
      ok(after.sw <= after.cw, `悬停后出现横向溢出，侧栏底部会多出拖动条：${after.sw} > ${after.cw}`);

      // 位移本身要还在，否则是「把效果一起删掉」而不是修好
      const moved = await ev(`getComputedStyle(document.querySelector('.nav-item[data-view="team"] .nav-label')).transform`);
      ok(/matrix\(1, 0, 0, 1, 2, 0\)/.test(moved), `悬停位移没了：${moved}`);

      // 鼠标移开，别把悬停态留给后面的用例
      await cdp.send("Input.dispatchMouseEvent", { type: "mouseMoved", x: 4, y: 4 });
      return `侧栏宽 ${before.cw}px 无横向溢出（静止 / 悬停），位移落在文字上`;
    });

    await step("TC-E66", "点仪表盘数字与图表能跳到对应的任务明细", async () => {
      await ev(`document.querySelector('.nav-item[data-view="dashboard"]').click()`);
      await sleep(1200);
      const total = Number(await ev(`document.getElementById('statTotal').textContent`));
      ok(total > 0, "仪表盘没有数据，先前的用例可能把项目清空了");

      // 统计卡：DOM 点击，标题与行数应与统计值对上
      await ev(`document.querySelector('.stat-card[data-stat="total"]').click()`);
      const first = JSON.parse(await ev(`JSON.stringify({
        hidden: document.getElementById('drillPanel').hidden,
        title: document.getElementById('drillTitle').textContent,
        rows: document.querySelectorAll('#drillList [data-drill-task]').length
      })`));
      ok(first.hidden === false, "点统计卡后明细面板没打开");
      ok(first.title.includes("全部任务"), `明细标题不对：${first.title}`);
      ok(first.rows === total, `明细行数与统计值不一致：${first.rows} / ${total}`);

      // 点击某一行能打开任务详情（不是个纯展示的死列表）
      await ev(`document.querySelector('#drillList [data-drill-task]').click()`);
      ok((await ev(`document.getElementById('taskModal').open`)) === true, "点明细行没有打开任务弹窗");
      await ev(`document.getElementById('btnCancelTask').click()`);
      await ev(`document.getElementById('drillDone').click()`);
      await sleep(320);
      ok((await ev(`document.getElementById('drillPanel').hidden`)) === true, "关闭后明细面板仍停在页面上");

      // 画布点击：位图坐标 → CSS 坐标，点在状态分布图例带上。
      // 必须用真实鼠标事件：element.click() 不带 clientX/clientY，坐标换算会拿到 0。
      await ev(`document.getElementById('chartStatus').scrollIntoView({block:'center',behavior:'instant'})`);
      await sleep(160);
      const box = JSON.parse(await ev(`(()=>{
        const cv=document.getElementById('chartStatus');const r=cv.getBoundingClientRect();
        // 图例块整体以画布中线为中心排布：点中线一定能落到某一行，
        // 写死第一行坐标会因项目列数变化而落空（3 列时第一行更靠下）
        return JSON.stringify({x:r.left+r.width*(350/cv.width),y:r.top+r.height/2});
      })()`));
      await cdp.send("Input.dispatchMouseEvent", { type: "mouseMoved", x: box.x, y: box.y });
      await cdp.send("Input.dispatchMouseEvent", { type: "mousePressed", x: box.x, y: box.y, button: "left", buttons: 1, clickCount: 1 });
      await cdp.send("Input.dispatchMouseEvent", { type: "mouseReleased", x: box.x, y: box.y, button: "left", buttons: 0, clickCount: 1 });
      const second = JSON.parse(await ev(`JSON.stringify({
        hidden: document.getElementById('drillPanel').hidden,
        title: document.getElementById('drillTitle').textContent,
        stages: [...document.querySelectorAll('#drillList .drill-main small')].map(n=>n.textContent.split(' · ')[0])
      })`));
      ok(second.hidden === false, `点环形图图例没有打开明细：坐标 ${Math.round(box.x)},${Math.round(box.y)}`);
      ok(!second.title.includes("全部任务"), "环形图明细没有切换内容");
      if (second.stages.length) {
        ok(new Set(second.stages).size === 1, `明细里混进了别的阶段：${second.stages.join('/')}`);
      }

      // 键盘：Enter 取这一项里最大的一块，保证图表不是只能鼠标点
      await ev(`document.getElementById('drillDone').click()`);
      await sleep(260);
      await ev(`(()=>{const cv=document.getElementById('chartPriority');cv.focus();cv.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));return 1})()`);
      const third = await ev(`document.getElementById('drillTitle').textContent`);
      ok(third.includes("优先级"), `键盘打开的不是优先级明细：${third}`);
      await ev(`document.getElementById('drillDone').click()`);
      await sleep(260);
      return `${total} 个任务可下钻：统计卡 / 扇区图例 / 键盘三条路径都能打开明细`;
    });

    await step("TC-E67", "MySQL 向导：识别连接串 → 试连 → 一键建库建表 → 查询", async () => {
      await ev(`document.querySelector('.nav-item[data-view="db"]').click()`);
      await sleep(350);
      ok((await ev(`document.getElementById('view-db').hidden`)) === false, "MySQL 接入视图没打开");

      // 傻瓜式：整段贴连接串自动拆字段（密码里的 @ 要 URL 编码）
      await ev(`(()=>{const e=document.getElementById('dbPaste');e.value='mysql://root:Nexus%402026@127.0.0.1:${MOCK_DB_PORT}/nexusboard';document.getElementById('dbPasteBtn').click();return 1})()`);
      const form = JSON.parse(await ev(`JSON.stringify({
        host: document.getElementById('dbHost').value,
        port: document.getElementById('dbPort').value,
        user: document.getElementById('dbUser').value,
        db: document.getElementById('dbName').value,
        pass: document.getElementById('dbPass').value
      })`));
      ok(form.host === "127.0.0.1" && form.user === "root" && form.db === "nexusboard", `连接串没拆对：${JSON.stringify(form)}`);
      ok(Number(form.port) === MOCK_DB_PORT, `端口没识别：${form.port} / ${MOCK_DB_PORT}`);
      ok(form.pass === "Nexus@2026", `密码没从 %40 还原：${form.pass}`);

      // 试连：走的是真 HTTP → 真协议握手
      await ev(`document.getElementById('dbTest').click()`);
      await sleep(700);
      const tested = JSON.parse(await ev(`JSON.stringify({
        kind: document.getElementById('dbStatus').dataset.kind,
        text: document.getElementById('dbStatus').textContent,
        badge: document.getElementById('dbConnBadge').textContent
      })`));
      ok(tested.kind === "ok" && tested.text.includes("8.0.36"), `试连失败：${JSON.stringify(tested)}`);
      ok(tested.badge.includes("已连接"), `连接徽标没更新：${tested.badge}`);

      // 预览：同一份 SQL 生成函数，浏览器与服务端共用
      await ev(`document.getElementById('dbPreview').click()`);
      const preview = JSON.parse(await ev(`JSON.stringify({
        hidden: document.getElementById('dbSqlPreview').hidden,
        text: document.getElementById('dbSqlPreview').textContent
      })`));
      ok(preview.hidden === false && preview.text.includes("CREATE DATABASE"), "没有生成可预览的建库 SQL");

      // 一键建库建表：断言每一步都成功，并且服务端真的收到了 DDL 与数据
      const before = mockDbQueriesCount();
      await ev(`document.getElementById('dbBootstrap').click()`);
      await sleep(900);
      const boot = JSON.parse(await ev(`JSON.stringify({
        kind: document.getElementById('dbStatus').dataset.kind,
        text: document.getElementById('dbStatus').textContent,
        steps: [...document.querySelectorAll('#dbRunSteps li')].map(n=>n.dataset.ok),
        tables: document.querySelectorAll('#dbTables .db-table-row').length,
        step2: document.querySelector('#dbSteps li[data-step="1"]').dataset.state
      })`));
      ok(boot.kind === "ok", `建库建表没成功：${JSON.stringify(boot)}`);
      ok(boot.steps.length > 10 && boot.steps.every((v) => v === "true"), `执行步骤有失败：${boot.steps.join(',')}`);
      ok(boot.tables > 0, "建完没有回读表清单");
      ok(boot.step2 === "done", `步骤 2 没标完成：${boot.step2}`);
      const after = mockDbQueriesCount();
      ok(after > before + 10, `服务端只收到 ${after - before} 条语句，DDL 没真的发出去`);

      // 查询：结果表格与耗时都渲染出来
      await ev(`document.querySelector('#dbQueryPresets [data-query="overview"]').click()`);
      await ev(`document.getElementById('dbRun').click()`);
      await sleep(700);
      const query = JSON.parse(await ev(`JSON.stringify({
        kind: document.getElementById('dbQueryStatus').dataset.kind,
        text: document.getElementById('dbQueryStatus').textContent,
        cols: document.querySelectorAll('#dbResult thead th').length,
        rows: document.querySelectorAll('#dbResult tbody tr').length,
        exportHidden: document.getElementById('dbExport').hidden,
        step3: document.querySelector('#dbSteps li[data-step="2"]').dataset.state
      })`));
      ok(query.kind === "ok" && query.text.includes("行"), `查询没成功：${JSON.stringify(query)}`);
      ok(query.cols === 3 && query.rows === 2, `结果表不对：${query.cols} 列 / ${query.rows} 行`);
      ok(query.exportHidden === false, "有结果却没有导出按钮");
      ok(query.step3 === "done", `步骤 3 没标完成：${query.step3}`);
      return `连接串自动识别；试连通；${boot.steps.length} 条 DDL 全部成功；查询 ${query.rows} 行`;
    });

    await step("TC-E68", "查询闸门：写操作默认被拦，勾了才执行", async () => {
      const before = mockDbQueriesCount();
      await ev(`(()=>{const e=document.getElementById('dbSql');e.value='DELETE FROM nb_task';document.getElementById('dbRun').click();return 1})()`);
      await sleep(250);
      const blocked = JSON.parse(await ev(`JSON.stringify({
        kind: document.getElementById('dbQueryStatus').dataset.kind,
        text: document.getElementById('dbQueryStatus').textContent
      })`));
      ok(blocked.kind === "bad" && blocked.text.includes("允许写操作"), `写操作没被拦：${JSON.stringify(blocked)}`);
      ok(mockDbQueriesCount() === before, "被拦的语句居然发到了服务端");

      await ev(`(()=>{document.getElementById('dbAllowWrite').checked=true;document.getElementById('dbRun').click();return 1})()`);
      await sleep(350);
      const allowed = await ev(`document.getElementById('dbQueryStatus').dataset.kind`);
      ok(allowed === "ok", `勾选后仍执行失败：${allowed}`);
      ok(mockDbQueriesCount() > before, "写语句没有真的执行");

      await ev(`(()=>{document.getElementById('dbSql').value='SELECT 1; SELECT 2';document.getElementById('dbRun').click();return 1})()`);
      await sleep(250);
      const multi = await ev(`document.getElementById('dbQueryStatus').dataset.kind`);
      ok(multi === "bad", "多条语句没被拦住");
      await ev(`(()=>{document.getElementById('dbAllowWrite').checked=false;return 1})()`);
      return "默认只读：DELETE 被拦 / 勾选后执行 / 多语句仍被拦";
    });

    await step("TC-E69", "任务列表可选元素自动排序：已完成 / 逾期 / 序号 / 优先级", async () => {
      await clearBoardFilters();
      await ev(`document.querySelector('.nav-item[data-view="list"]').click()`);
      await sleep(260);
      const opts = JSON.parse(await ev(`JSON.stringify([...document.querySelectorAll('#listSortKey option')].map(o => o.value))`));
      ok(opts.length === 11, `排序元素应有 11 项，实际 ${opts.length}`);
      for (const key of ["completed", "overdue", "code", "priority"]) {
        ok(opts.includes(key), `排序元素缺「${key}」`);
      }

      // 选「已完成」升序：未完成的在前，已完成的整段沉到最后
      await ev(`(()=>{const s=document.getElementById('listSortKey');s.value='completed';s.dispatchEvent(new Event('change',{bubbles:true}));return 1})()`);
      await sleep(220);
      const doneFlags = () => ev(`JSON.stringify([...document.querySelectorAll('#listBody .list-row')].map(r=>r.classList.contains('done')))`);
      const flags = JSON.parse(await doneFlags());
      const firstDone = flags.indexOf(true);
      ok(firstDone === -1 || flags.slice(firstDone).every(Boolean), `按已完成升序不对：${JSON.stringify(flags)}`);

      // 方向按钮切降序：已完成的整段提到最前
      await ev(`document.getElementById('listSortDir').click()`);
      await sleep(200);
      const flags2 = JSON.parse(await doneFlags());
      const firstOpen = flags2.indexOf(false);
      ok(firstOpen === -1 || flags2.slice(firstOpen).every(v => !v), `按已完成降序不对：${JSON.stringify(flags2)}`);
      ok((await ev(`document.getElementById('listSortDir').textContent`)).includes("降序"), "方向按钮没切到降序");

      // 「逾期」也能选；点表头后下拉会跟着同步，两条路径不是两套状态
      await ev(`(()=>{const s=document.getElementById('listSortKey');s.value='overdue';s.dispatchEvent(new Event('change',{bubbles:true}));return 1})()`);
      await sleep(180);
      ok((await ev(`document.getElementById('listSortKey').value`)) === "overdue", "逾期没被选中");
      await ev(`document.querySelector('#listHead [data-sort="priority"]').click()`);
      await sleep(180);
      ok((await ev(`document.getElementById('listSortKey').value`)) === "priority", "点表头后下拉没同步到优先级");

      // 还原，别把排序状态留给后面的用例
      await ev(`(()=>{const s=document.getElementById('listSortKey');s.value='code';s.dispatchEvent(new Event('change',{bubbles:true}));if(document.getElementById('listSortDir').textContent.includes('降序'))document.getElementById('listSortDir').click();return 1})()`);
      return "11 个可选元素；已完成升/降序分段正确；表头与下拉双向同步";
    });

    await step("TC-E70", "数据仓结果：选元素自动排序、上下翻页、长盒子可收起", async () => {
      await ev(`document.querySelector('.nav-item[data-view="db"]').click()`);
      await sleep(220);
      await ev(`(()=>{document.getElementById('dbAllowWrite').checked=false;document.getElementById('dbSql').value='SELECT code, priority, is_overdue, is_done, title FROM nb_pager_test';document.getElementById('dbRun').click();return 1})()`);
      await sleep(800);
      const first = JSON.parse(await ev(`JSON.stringify({
        kind: document.getElementById('dbQueryStatus').dataset.kind,
        heads: [...document.querySelectorAll('#dbResult thead th button')].map(b=>b.textContent.trim()),
        rows: document.querySelectorAll('#dbResult tbody tr').length,
        info: (document.getElementById('dbResultInfo')||{}).textContent || '',
        opts: [...document.querySelectorAll('#dbSortKey option')].map(o=>o.textContent)
      })`));
      ok(first.kind === "ok", `多行查询没成功：${JSON.stringify(first)}`);
      ok(first.rows === 12, `首页应显示 12 行，实际 ${first.rows}`);
      for (const label of ["序号", "优先级", "逾期", "已完成"]) {
        ok(first.heads.some(h => h.startsWith(label)), `表头缺「${label}」：${JSON.stringify(first.heads)}`);
        ok(first.opts.includes(label), `排序下拉缺「${label}」`);
      }
      ok(/共 25 行/.test(first.info) && /1 \/ 3/.test(first.info), `翻页信息不对：${first.info}`);

      // 上下翻页：第 2 页，再到只剩 1 行的末页（「下一页」禁用）
      await ev(`document.querySelector('#dbResult [data-page="next"]').click()`);
      await sleep(160);
      ok((await ev(`document.getElementById('dbResultInfo').textContent`)).includes("2 / 3"), "没翻到第 2 页");
      await ev(`document.querySelector('#dbResult [data-page="next"]').click()`);
      await sleep(160);
      const last = JSON.parse(await ev(`JSON.stringify({
        rows: document.querySelectorAll('#dbResult tbody tr').length,
        nextDisabled: document.querySelector('#dbResult [data-page="next"]').disabled,
        prevDisabled: document.querySelector('#dbResult [data-page="prev"]').disabled
      })`));
      ok(last.rows === 1 && last.nextDisabled === true && last.prevDisabled === false, `末页不对：${JSON.stringify(last)}`);

      // 选「逾期」列排序：回到第一页后，0 值有 16 行足够铺满，第一页不该冒出 1
      await ev(`(()=>{const s=document.getElementById('dbSortKey');s.value='2';s.dispatchEvent(new Event('change',{bubbles:true}));return 1})()`);
      await sleep(180);
      const asc = JSON.parse(await ev(`JSON.stringify({
        info: document.getElementById('dbResultInfo').textContent,
        col: [...document.querySelectorAll('#dbResult tbody tr')].map(r=>r.children[2].textContent)
      })`));
      ok(asc.info.includes("1 / 3") && asc.col.every(v => v === "0"), `按逾期升序不对：${JSON.stringify(asc)}`);
      await ev(`document.getElementById('dbSortDir').click()`);
      await sleep(180);
      const desc = JSON.parse(await ev(`JSON.stringify([...document.querySelectorAll('#dbResult tbody tr')].map(r=>r.children[2].textContent))`));
      ok(desc[0] === "1" && desc.filter(v => v === "1").length === 9, `按逾期降序不对：${JSON.stringify(desc)}`);

      // 长盒子可收起：数据仓查询面板与仪表盘图表卡共用同一套按钮
      await ev(`document.querySelector('.db-query .box-collapse').click()`);
      await sleep(160);
      const collapsed = JSON.parse(await ev(`JSON.stringify({
        collapsed: document.querySelector('.db-query').classList.contains('collapsed'),
        resultHeight: document.getElementById('dbResult').getBoundingClientRect().height,
        aria: document.querySelector('.db-query .box-collapse').getAttribute('aria-expanded')
      })`));
      ok(collapsed.collapsed === true && collapsed.resultHeight === 0 && collapsed.aria === "false", `收起没生效：${JSON.stringify(collapsed)}`);
      await ev(`document.querySelector('.db-query .box-collapse').click()`);
      await sleep(160);
      ok((await ev(`document.querySelector('.db-query').classList.contains('collapsed')`)) === false, "展开没生效");

      await ev(`document.querySelector('.nav-item[data-view="dashboard"]').click()`);
      await sleep(220);
      const chartBtns = Number(await ev(`document.querySelectorAll('#view-dashboard .chart-card .box-collapse').length`));
      ok(chartBtns >= 8, `仪表盘图表卡没有收起按钮：${chartBtns}`);
      return "25 行分 3 页上下翻；序号 / 优先级 / 逾期 / 已完成可点选排序；数据仓与仪表盘盒子均可收起";
    });

    await step("TC-E71", "甘特依赖：直角折线分通道、悬停高亮、今日线可见", async () => {
      // 造 3 条同出点依赖，实测页面里不再挤成一条走廊。
      // 先挑「既没有前置、也不是别人前置」的干净任务，避开 TC-E34 已建的边和循环校验。
      await ev(`document.querySelector('.nav-item[data-view="board"]').click()`);
      await sleep(240);
      const plan = JSON.parse(await ev(`JSON.stringify((()=>{
        const s=${stored()};
        const ids=[...document.querySelectorAll('#board .card')].map(n=>n.dataset.tid);
        const byId=Object.fromEntries(s.tasks.map(t=>[t.id,t]));
        const touched=id=>(byId[id]?.blockedBy||[]).length>0 || s.tasks.some(t=>(t.blockedBy||[]).includes(id));
        return {clean:ids.filter(id=>!touched(id)), total:ids.length};
      })())`));
      ok(plan.clean.length >= 4, `干净任务不足 4 个，无法构造同出点多依赖：${JSON.stringify(plan)}`);
      const [root, ...children] = plan.clean.slice(0, 4);
      for (const child of children) {
        await ev(`document.querySelector('.card[data-tid="${child}"]').click()`);
        await sleep(200);
        const added = await ev(`(()=>{
          const sel=document.getElementById('fBlockedBy');
          const o=sel&&[...sel.options].find(x=>x.value==='${root}');
          if(!o) return 0;
          o.selected=true;
          document.getElementById('taskForm').dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));
          return 1;
        })()`);
        ok(added === 1, `前置选项未找到：${child} → ${root}`);
        await sleep(300);
        await ev(`(()=>{const d=document.getElementById('taskModal');if(d&&d.open)d.close();return 1})()`);
        await sleep(80);
      }

      await ev(`document.querySelector('.nav-item[data-view="gantt"]').click()`);
      await sleep(440);
      const g = JSON.parse(await ev(`JSON.stringify((()=>{
        const svg=document.querySelector('#ganttWrap svg');
        const groups=[...svg.querySelectorAll('.gantt-dep-group')];
        const paths=[...svg.querySelectorAll('.gantt-dep')];
        const halos=[...svg.querySelectorAll('.gantt-dep-halo')];
        const kids=[...svg.children].map(n=>n.getAttribute('class')||'');
        const headXs=[...svg.querySelectorAll('.gantt-head-text')].map(t=>Number(t.getAttribute('x')));
        return {
          groups:groups.length,
          lanes:[...new Set(groups.map(x=>x.dataset.laneX))],
          lanesByRoot:groups.filter(x=>x.dataset.from==='${root}').map(x=>x.dataset.laneX),
          paths:paths.length, halos:halos.length,
          curves:paths.filter(p=>/C/.test(p.getAttribute('d')||'')).length,
          corners:paths.filter(p=>/Q/.test(p.getAttribute('d')||'')).length,
          dirty:paths.filter(p=>/NaN|Infinity|undefined/.test(p.getAttribute('d')||'')).length,
          firstBg:kids.findIndex(c=>c.includes('gantt-row-bg')),
          firstRow:kids.findIndex(c=>c.includes('gantt-row')&&!c.includes('gantt-row-bg')),
          firstDep:kids.findIndex(c=>c.includes('gantt-dep-group')),
          today:!!svg.querySelector('.gantt-today'),
          pill:!!svg.querySelector('.gantt-today-pill'),
          arrowFills:[...svg.querySelectorAll('marker path')].map(p=>getComputedStyle(p).fill),
          range:(svg.querySelector('.gantt-range-text')||{}).textContent||'',
          headGap:Math.min(...headXs.slice(1).map((x,i)=>x-headXs[i])),
          hint:document.getElementById('ganttHint').textContent
        };
      })())`));
      ok(g.groups >= 3 && g.paths === g.groups && g.halos === g.groups, `依赖线 / halo 数量不对：${JSON.stringify(g)}`);
      ok(new Set(g.lanesByRoot).size >= 3, `同出点的依赖没有分到不同通道：${JSON.stringify(g.lanesByRoot)}`);
      ok(g.curves === 0 && g.corners > 0, `仍在用旧的贝塞尔曲线：${JSON.stringify(g)}`);
      ok(g.dirty === 0, `path 里混进了脏坐标：${JSON.stringify(g)}`);
      ok(g.firstBg >= 0 && g.firstBg < g.firstRow && g.firstRow < g.firstDep, `SVG 层序错误（行底盖住线）：${JSON.stringify(g)}`);
      ok(g.today && g.pill && /—/.test(g.range), `今日线 / 胶囊 / 跨度缺失：${JSON.stringify(g)}`);
      ok(g.arrowFills.length === 2 && g.arrowFills.every(f => f && f !== "none"), `箭头 marker 没取到颜色：${JSON.stringify(g.arrowFills)}`);
      ok(g.headGap >= 40, `表头日期仍挤在一起，最小间距 ${g.headGap}px`);
      ok(/条依赖边/.test(g.hint), `摘要没写依赖数：${g.hint}`);

      // 悬停任务行：相关依赖高亮、其余淡化；移出后清空
      await ev(`document.querySelector('#ganttWrap .gantt-row').dispatchEvent(new MouseEvent('mouseover',{bubbles:true}))`);
      await sleep(140);
      const hl = JSON.parse(await ev(`JSON.stringify({
        active:document.querySelectorAll('.gantt-dep-group.is-active').length,
        dim:document.querySelectorAll('.gantt-dep-group.is-dim').length
      })`));
      ok(hl.active + hl.dim > 0, `悬停没有联动依赖线：${JSON.stringify(hl)}`);
      await ev(`document.getElementById('ganttWrap').dispatchEvent(new MouseEvent('mouseleave'))`);
      await sleep(120);
      ok((await ev(`document.querySelectorAll('.gantt-dep-group.is-dim').length`)) === 0, "移出后高亮没清空");
      await cdp.shot("17-gantt-deps.png");
      return `${g.groups} 条依赖走直角折线，同出点分 ${new Set(g.lanesByRoot).size} 个通道；层序 / 今日线 / 悬停联动均正常`;
    });

    await step("TC-E72", "时间线：网格周末今日线、状态点与图例、色条可点", async () => {
      await ev(`document.querySelector('.nav-item[data-view="timeline"]').click()`);
      await sleep(380);
      const t = JSON.parse(await ev(`JSON.stringify((()=>{
        const head=document.getElementById('timelineHead');
        const body=document.getElementById('timelineBody');
        return {
          days:head.querySelectorAll('.timeline-day').length,
          months:[...head.querySelectorAll('.timeline-month')].filter(n=>n.textContent.trim()).length,
          todayHead:head.querySelectorAll('.timeline-day.today').length,
          weekendHead:head.querySelectorAll('.timeline-day.weekend').length,
          rows:body.querySelectorAll('.timeline-row').length,
          bars:body.querySelectorAll('.timeline-bar').length,
          dots:body.querySelectorAll('.timeline-dot').length,
          gloss:body.querySelectorAll('.timeline-bar-gloss').length,
          weekendCols:body.querySelectorAll('.timeline-weekend-col').length,
          todayLines:body.querySelectorAll('.timeline-today-line').length,
          legend:document.querySelectorAll('#timelineLegend span').length,
          empty:body.querySelectorAll('.timeline-empty').length
        };
      })())`));
      ok(t.days === 15 && t.todayHead === 1 && t.weekendHead > 0, `表头不对：${JSON.stringify(t)}`);
      ok(t.months >= 1, `缺月份标记：${JSON.stringify(t)}`);
      ok(t.rows > 0 && t.bars === t.rows && t.dots === t.rows && t.gloss === t.rows, `行 / 条 / 状态点不齐：${JSON.stringify(t)}`);
      ok(t.weekendCols > 0 && t.todayLines === t.rows, `周末带 / 今日线不齐：${JSON.stringify(t)}`);
      ok(t.legend >= 5 && t.empty === 0, `图例或空状态异常：${JSON.stringify(t)}`);
      await ev(`document.querySelector('#timelineBody .timeline-bar').click()`);
      await sleep(240);
      ok((await ev(`document.getElementById('taskModal').open`)) === true, "点击时间线色条未打开任务");
      await ev(`document.getElementById('btnCancelTask').click()`);
      await cdp.shot("18-timeline.png");
      await ev(`document.querySelector('.nav-item[data-view="board"]').click()`);
      return `${t.rows} 行色条；周末 ${t.weekendHead} 列 / 今日线 ${t.todayLines} 条；图例 ${t.legend} 项`;
    });

    await step("TC-E73", "任务弹窗：重复规则校验、摘要、落库与回填", async () => {
      await ev(`document.querySelector('.nav-item[data-view="board"]').click()`);
      await sleep(220);
      await ev(`document.dispatchEvent(new KeyboardEvent('keydown',{key:'n',bubbles:true}))`);
      await sleep(200);
      ok((await ev(`document.getElementById('taskModal').open`)) === true, "N 未打开新建弹窗");

      // 非法规则必须先拦住，不能写进快照
      await ev(`(()=>{const g=id=>document.getElementById(id);g('fTitle').value='E2E重复任务';const r=g('fRecurRule');r.value='FREQ=HOURLY';r.dispatchEvent(new Event('input',{bubbles:true}));g('taskForm').dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));return 1})()`);
      await sleep(180);
      ok((await ev(`document.getElementById('taskModal').open`)) === true, "非法 RRULE 未被拦截");
      ok((await ev(`document.getElementById('fRecurHint').textContent`)).includes("规则有误"), "非法规则没有错误摘要");

      // 合法规则 + 截止日：摘要给出下一次日期
      await ev(`(()=>{const g=id=>document.getElementById(id);g('fDue').value='2026-12-05';g('fDue').dispatchEvent(new Event('change',{bubbles:true}));const r=g('fRecurRule');r.value='FREQ=WEEKLY;BYDAY=SA;COUNT=4';r.dispatchEvent(new Event('input',{bubbles:true}));return 1})()`);
      const hint = await ev(`document.getElementById('fRecurHint').textContent`);
      ok(hint.includes("每周") && hint.includes("2026-12-12"), `摘要不对：${hint}`);
      await ev(`document.getElementById('taskForm').dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}))`);
      await sleep(280);

      const rec = JSON.parse(await ev(`JSON.stringify(${stored()}.tasks.find(t=>t.title==='E2E重复任务'))`));
      ok(rec && rec.recurrence === "FREQ=WEEKLY;BYDAY=SA;COUNT=4", `规则未落库：${JSON.stringify(rec && rec.recurrence)}`);
      const marked = await ev(`(()=>{const c=[...document.querySelectorAll('#board .card')].find(n=>n.querySelector('.card-title')?.textContent==='E2E重复任务');return !!c && !!c.querySelector('.recur')})()`);
      ok(marked === true, "看板卡片没有重复标记");

      await ev(`(()=>{const c=[...document.querySelectorAll('#board .card')].find(n=>n.querySelector('.card-title')?.textContent==='E2E重复任务');c.click();return 1})()`);
      await sleep(180);
      ok((await ev(`document.getElementById('fRecurRule').value`)) === rec.recurrence, "重新打开没有回填规则");
      ok((await ev(`document.getElementById('fRecurHint').textContent`)).includes("每周"), "回填后没有摘要");
      await ev(`document.getElementById('btnCancelTask').click()`);
      await cdp.shot("19-recurrence.png");
      return "非法规则拦截、中文摘要、落库、卡片标记与回填均正常";
    });

    await step("TC-E74", "侧栏导出 ICS：文件含 VCALENDAR 骨架与 RRULE", async () => {
      const captured = await ev(`(async()=>{
        const g=id=>document.getElementById(id);
        const origCreate=URL.createObjectURL;
        const origClick=HTMLAnchorElement.prototype.click;
        let blob=null,name='';
        URL.createObjectURL=(b)=>{blob=b;return 'blob:stub-ics';};
        HTMLAnchorElement.prototype.click=function(){if(this.download.endsWith('.ics'))name=this.download;};
        try { g('btnExportIcs').click(); } finally {
          URL.createObjectURL=origCreate;
          HTMLAnchorElement.prototype.click=origClick;
        }
        return {name, text: blob ? await blob.text() : ''};
      })()`);
      ok(captured.name.endsWith(".ics"), `下载文件名不对：${captured.name}`);
      ok(/BEGIN:VCALENDAR/.test(captured.text) && /PRODID:-\/\/NexusBoard\//.test(captured.text), "ICS 骨架缺失");
      ok(/RRULE:FREQ=WEEKLY;INTERVAL=1;BYDAY=SA/.test(captured.text), `RRULE 未写入：${captured.text.slice(0, 500)}`);
      ok(/SUMMARY:E2E重复任务/.test(captured.text), "重复任务未进入日历导出");
      return `导出 ${captured.name}，含 RRULE 与任务标题`;
    });

    await step("TC-E75", "载入远端前先预览差异：取消不覆盖，确认才覆盖", async () => {
      let store = null;
      const mock = http.createServer((req, res) => {
        res.setHeader("Access-Control-Allow-Origin", "*");
        res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization, Accept");
        res.setHeader("Access-Control-Allow-Methods", "GET, PUT, OPTIONS");
        if (req.method === "OPTIONS") { res.writeHead(204).end(); return; }
        if (req.method === "GET") {
          if (!store) { res.writeHead(404).end("{}"); return; }
          res.writeHead(200, { "Content-Type": "application/json" }).end(JSON.stringify(store));
          return;
        }
        if (req.method === "PUT") {
          let body = "";
          req.on("data", (c) => { body += c; });
          req.on("end", () => {
            try {
              store = JSON.parse(body);
              res.writeHead(200, { "Content-Type": "application/json" }).end('{"ok":true}');
            } catch {
              res.writeHead(400).end("bad json");
            }
          });
          return;
        }
        res.writeHead(405).end();
      });
      await new Promise((r) => mock.listen(0, "127.0.0.1", r));
      const base = `http://127.0.0.1:${mock.address().port}/state`;
      try {
        await ev(`document.getElementById('btnDataSource').click()`);
        await sleep(200);
        await ev(`document.querySelector('.ds-type[data-ds="rest"]').click()`);
        await sleep(150);
        await ev(`document.querySelector('#dsFields [data-field="baseUrl"]').value=${JSON.stringify(base)}`);
        await ev(`document.getElementById('dsPush').click()`);
        await sleep(900);
        ok(store && store.state, "REST 端没收到数据");

        const target = JSON.parse(await ev(`JSON.stringify(${stored()}.tasks[0])`));
        const remoteTask = store.state.tasks.find((x) => x.id === target.id);
        ok(!!remoteTask, "远端没有对应任务");
        remoteTask.title = "远端改名-预览验证";

        await ev(`document.getElementById('dsPull').click()`);
        await sleep(700);
        const pv = JSON.parse(await ev(`JSON.stringify({
          hidden: document.getElementById('dsDiff').hidden,
          summary: document.getElementById('dsDiffSummary').textContent,
          items: [...document.querySelectorAll('#dsDiffList li')].map(n => n.textContent),
          destructive: document.getElementById('dsDiffSummary').dataset.destructive
        })`));
        ok(pv.hidden === false && pv.summary.includes("修改"), `没有显示差异摘要：${JSON.stringify(pv)}`);
        ok(pv.items.some((s) => s.includes("远端改名-预览验证")), `逐条预览缺失：${JSON.stringify(pv.items)}`);
        ok(pv.destructive === "yes", "破坏性差异没有标出");
        const localBefore = await ev(`JSON.parse(localStorage.getItem('nexusboard.v1')).tasks.find(t=>t.id===${JSON.stringify(target.id)}).title`);
        ok(localBefore === target.title, `预览阶段本地已被覆盖：${localBefore}`);
        await cdp.shot("20-diff-preview.png");

        await ev(`document.getElementById('dsPullCancel').click()`);
        ok((await ev(`document.getElementById('dsDiff').hidden`)) === true, "取消后预览区未收起");
        const localCancelled = await ev(`JSON.parse(localStorage.getItem('nexusboard.v1')).tasks.find(t=>t.id===${JSON.stringify(target.id)}).title`);
        ok(localCancelled === target.title, "取消后本地被覆盖");

        await ev(`document.getElementById('dsPull').click()`);
        await sleep(700);
        await ev(`document.getElementById('dsPullConfirm').click()`);
        await sleep(900);
        const after = await ev(`JSON.parse(localStorage.getItem('nexusboard.v1')).tasks.find(t=>t.id===${JSON.stringify(target.id)}).title`);
        ok(after === "远端改名-预览验证", `确认后未覆盖：${after}`);

        await ev(`document.querySelector('.ds-type[data-ds="local"]').click()`);
        await sleep(150);
        await ev(`document.getElementById('dsPush').click()`);
        await sleep(700);
        ok((await ev(`document.getElementById('dsBadge').textContent`)).includes("浏览器本地"), "未切回本地");
        await ev(`document.getElementById('dataSourceModal').close()`);
        return "摘要 / 逐条预览可读，取消不覆盖，确认后才载入";
      } finally {
        mock.close();
      }
    });

    /* ---------- TC-E76～E130：工具实验室（55 条真实浏览器用例） ----------
       每条都通过 CDP 在真实页面里点按钮、填 textarea、读 DOM 结果，
       不直接调用 labs.js 的函数，保证验的是「界面真的接上了」。 */
    const labsOpen = async () => {
      const opened = await ev(`document.getElementById('hubModal').open`);
      if (!opened) { await ev(`document.getElementById('btnHub').click()`); await sleep(200); }
      await ev(`document.querySelector('#hubTabs [data-tab="labs"]').click()`);
      await sleep(140);
    };
    const labRows = async () => JSON.parse(await ev(`(()=>{const o={};document.querySelectorAll('#labResult .lab-row').forEach(r=>{o[r.querySelector('.lab-key').textContent]=r.querySelector('.lab-val').textContent});return JSON.stringify(o)})()`));
    const labsRun = async (tool, text) => {
      await labsOpen();
      await ev(`document.querySelector('#labChips [data-lab-tool="${tool}"]').click()`);
      await sleep(90);
      await ev(`(()=>{const e=document.getElementById('labInput');e.value=${JSON.stringify(text)};document.getElementById('btnLabRun').click();return 1})()`);
      await sleep(140);
      return labRows();
    };

    await step("TC-E76", "工具实验室：第 7 个页签与 10 个工具芯片", async () => {
      await labsOpen();
      const s = JSON.parse(await ev(`JSON.stringify({
        tabs: [...document.querySelectorAll('#hubTabs .hub-tab')].map(b => b.dataset.tab),
        chips: [...document.querySelectorAll('#labChips .lab-chip')].map(b => b.dataset.labTool),
        title: document.querySelector('#hubTabs [data-tab="labs"]').textContent
      })`));
      ok(s.tabs.includes("labs"), `缺少 labs 页签：${s.tabs.join(",")}`);
      ok(s.tabs.length === 7, `页签数应为 7，实际 ${s.tabs.length}`);
      ok(s.chips.length === 10, `工具数应为 10，实际 ${s.chips.length}`);
      ok(s.title.includes("工具实验室"), `页签标题不对：${s.title}`);
      return `${s.tabs.length} 页签 / ${s.chips.length} 工具`;
    });

    await step("TC-E77", "工具实验室：初始只读占位与唯一选中态", async () => {
      await labsOpen();
      await ev(`document.querySelector('#labChips [data-lab-tool="formula"]').click()`);
      await sleep(120);
      const s = JSON.parse(await ev(`JSON.stringify({
        placeholder: !!document.getElementById('labPlaceholder'),
        pressed: [...document.querySelectorAll('#labChips .lab-chip')].filter(b => b.getAttribute('aria-pressed') === 'true').map(b => b.dataset.labTool),
        input: document.getElementById('labInput').value,
        hint: document.getElementById('labHint').textContent
      })`));
      ok(s.placeholder === true, "初始应显示只读占位提示");
      ok(s.pressed.length === 1 && s.pressed[0] === "formula", `选中态不唯一：${s.pressed.join(",")}`);
      ok(s.input === "", "切换工具后输入框应清空");
      ok(s.hint.includes("逆波兰"), `提示未随工具更新：${s.hint}`);
      return "占位 / 选中态 / 提示联动正常";
    });

    await step("TC-E78", "工具实验室：页脚计数、番茄钟与动作按钮", async () => {
      await labsOpen();
      const s = JSON.parse(await ev(`JSON.stringify({
        count: document.getElementById('labCount').textContent,
        foot: document.getElementById('labFoot').textContent,
        buttons: ['btnLabRun','btnLabSample','btnLabClear','btnLabAll'].map(id => !!document.getElementById(id))
      })`));
      ok(s.count === "10", `工具计数应为 10，实际 ${s.count}`);
      ok(s.foot.includes("专注") && s.foot.includes("25:00"), `页脚番茄钟信息缺失：${s.foot}`);
      ok(s.buttons.every(Boolean), `动作按钮不齐：${s.buttons}`);
      return "页脚与四个动作按钮齐全";
    });

    await step("TC-E79", "工具实验室：填入示例直接产出结果", async () => {
      await labsOpen();
      await ev(`document.querySelector('#labChips [data-lab-tool="formula"]').click()`);
      await sleep(90);
      await ev(`document.getElementById('btnLabSample').click()`);
      await sleep(140);
      const s = JSON.parse(await ev(`JSON.stringify({
        value: document.getElementById('labInput').value,
        rows: document.querySelectorAll('#labResult .lab-row').length,
        tool: document.getElementById('labResult')?.dataset.tool || ''
      })`));
      ok(s.value === "a * 2 + 3", `示例未填入输入框：${s.value}`);
      ok(s.tool === "formula" && s.rows >= 5, `填入示例未产出结果：${s.tool}/${s.rows}`);
      return "示例输入 → 结果表联动";
    });

    await step("TC-E80", "工具实验室：清空回到初始只读态", async () => {
      await labsOpen();
      await ev(`document.querySelector('#labChips [data-lab-tool="report"]').click()`);
      await sleep(90);
      await ev(`document.getElementById('btnLabSample').click()`);
      await sleep(140);
      ok((await ev(`!!document.getElementById('labResult')`)) === true, "示例未产出结果");
      await ev(`document.getElementById('btnLabClear').click()`);
      await sleep(140);
      const s = JSON.parse(await ev(`JSON.stringify({
        placeholder: !!document.getElementById('labPlaceholder'),
        result: !!document.getElementById('labResult'),
        value: document.getElementById('labInput').value
      })`));
      ok(s.placeholder === true && s.result === false, "清空后结果区未回到占位态");
      ok(s.value === "", "清空后输入框仍有内容");
      return "清空 → 占位恢复";
    });

    await step("TC-E81", "工具实验室：全部自检覆盖 10 个工具且全通过", async () => {
      await labsOpen();
      await ev(`document.getElementById('btnLabAll').click()`);
      await sleep(180);
      const rows = await labRows();
      const all = JSON.parse(await ev(`JSON.stringify({
        total: document.getElementById('labResult').dataset.rows,
        text: document.getElementById('labOutput').textContent
      })`));
      ok(rows["工具总数"] === "10", `工具总数不对：${rows["工具总数"]}`);
      ok(rows["通过数"] === "10" && rows["失败数"] === "0", `自检未全通过：${rows["通过数"]}/${rows["失败数"]}`);
      ok(Number(all.total) === 13, `结果行数应为 3+10=13，实际 ${all.total}`);
      for (const label of ["公式求值","报表模板","工作流图","路线图","容量规划","高级图表","搜索索引","导出格式","数据校验","通用工具"]) {
        ok(all.text.includes(label), `自检结果缺少 ${label}`);
      }
      return "10/10 通过，13 行摘要";
    });

    await step("TC-E82", "工具实验室：关闭弹窗再打开结果保持", async () => {
      await labsRun("formula", "a * 2 + 3");
      await ev(`document.getElementById('btnHubClose').click()`);
      await sleep(160);
      ok((await ev(`document.getElementById('hubModal').open`)) === false, "扩展中心未关闭");
      await labsOpen();
      const rows = await labRows();
      ok(rows["求值结果（变量=2）"] === "7", `重开后结果丢失：${JSON.stringify(rows)}`);
      return "关闭 / 重开后状态保持";
    });

    await step("TC-E83", "工具实验室：XSS 输入被转义，不产生可执行节点", async () => {
      await labsRun("export", "<img src=x onerror=window.__labXss=1>");
      const s = JSON.parse(await ev(`JSON.stringify({
        imgs: document.querySelectorAll('#labOutput img').length,
        xss: typeof window.__labXss,
        text: document.getElementById('labOutput').textContent
      })`));
      ok(s.imgs === 0, "结果区出现了真实 img 节点");
      ok(s.xss === "undefined", "onerror 被执行了");
      ok(s.text.includes("<img") || s.text.includes("&lt;img"), "转义后的原文应仍可读");
      return "用户输入按文本渲染";
    });

    await step("TC-E84", "工具实验室：结果值不含 undefined 或 NaN", async () => {
      const rows = await labsRun("charts", "2,4,4,6,8,10,12");
      const vals = Object.values(rows).join("|");
      ok(!vals.includes("undefined"), `结果出现 undefined：${vals}`);
      ok(!/NaN/.test(vals), `结果出现 NaN：${vals}`);
      return `${Object.keys(rows).length} 行均为有效值`;
    });

    await step("TC-E85", "工具实验室：同一输入重复运行结果一致", async () => {
      const a = await labsRun("utils", "2026-01-05");
      const b = await labsRun("utils", "2026-01-05");
      ok(JSON.stringify(a) === JSON.stringify(b), `两次结果不一致：${JSON.stringify(a)} / ${JSON.stringify(b)}`);
      return "两次结果逐项一致";
    });

    await step("TC-E86", "工具实验室：工具芯片 id 全部合法", async () => {
      await labsOpen();
      const ids = JSON.parse(await ev(`JSON.stringify([...document.querySelectorAll('#labChips .lab-chip')].map(b=>b.dataset.labTool))`));
      const valid = ["formula","report","graph","roadmap","capacity","charts","search","export","validate","utils"];
      ok(ids.length === valid.length && ids.every(id => valid.includes(id)), `存在非法工具 id：${ids.join(",")}`);
      return `${ids.length} 个工具 id 均合法`;
    });

    /* --- 公式求值 4 条 --- */
    await step("TC-E87", "公式工具：token 数与逆波兰式", async () => {
      const r = await labsRun("formula", "a * 2 + 3");
      ok(r["token 数"] === "5", `token 数不对：${r["token 数"]}`);
      ok(r["逆波兰式"].includes("*") && r["逆波兰式"].includes("+"), `逆波兰式不对：${r["逆波兰式"]}`);
      return r["逆波兰式"];
    });
    await step("TC-E88", "公式工具：变量代入求值结果", async () => {
      const r = await labsRun("formula", "a * 2 + 3");
      ok(r["表达式"] === "a * 2 + 3", `表达式回显不对：${r["表达式"]}`);
      ok(r["变量"] === "a", `变量收集不对：${r["变量"]}`);
      ok(r["求值结果（变量=2）"] === "7", `求值不对：${r["求值结果（变量=2）"]}`);
      return "变量=2 → 结果 7";
    });
    await step("TC-E89", "公式工具：括号配对判定", async () => {
      const good = await labsRun("formula", "(1+2)");
      ok(good["括号配对"] === "是", `配对括号被判错：${good["括号配对"]}`);
      const bad = await labsRun("formula", "(1+2");
      ok(bad["括号配对"] === "否", `不配对括号未识别：${bad["括号配对"]}`);
      return "配对 / 不配对均如实报告";
    });
    await step("TC-E90", "公式工具：空输入回退默认表达式", async () => {
      const r = await labsRun("formula", "");
      ok(r["表达式"] === "1 + 2", `空输入未回退：${r["表达式"]}`);
      ok(r["求值结果（变量=2）"] === "3", `默认求值不对：${r["求值结果（变量=2）"]}`);
      return "空输入 → 1 + 2 = 3";
    });

    /* --- 报表模板 4 条 --- */
    await step("TC-E91", "报表工具：行数与列数", async () => {
      const r = await labsRun("report", "登录页,8\n看板,13\n报表,5");
      ok(r["行数"] === "3" && r["列数"] === "2", `行列数不对：${r["行数"]}/${r["列数"]}`);
      return "3 行 2 列";
    });
    await step("TC-E92", "报表工具：末列求和与平均", async () => {
      const r = await labsRun("report", "登录页,8\n看板,13\n报表,5");
      ok(r["末列求和"] === "26", `求和不对：${r["末列求和"]}`);
      ok(r["末列平均"] !== "" && !/NaN/.test(r["末列平均"]), `平均值无效：${r["末列平均"]}`);
      return `求和 ${r["末列求和"]} / 平均 ${r["末列平均"]}`;
    });
    await step("TC-E93", "报表工具：生成 Markdown 表格", async () => {
      const r = await labsRun("report", "登录页,8\n看板,13\n报表,5");
      ok(r["Markdown 表格"].includes("|"), `未生成 Markdown 表格：${r["Markdown 表格"]}`);
      ok(r["Markdown 表格"].includes("登录页"), "表格内容未包含输入数据");
      return "Markdown 表格含输入行";
    });
    await step("TC-E94", "报表工具：空输入给出可读提示", async () => {
      const r = await labsRun("report", "   ");
      ok(r["提示"] === "请输入至少一行数据", `空输入提示不对：${r["提示"]}`);
      return "空输入 → 提示行";
    });

    /* --- 工作流图 4 条 --- */
    await step("TC-E95", "图工具：节点与边统计", async () => {
      const r = await labsRun("graph", "a->b\nb->c\na->c");
      ok(r["节点数"] === "3" && r["边数"] === "3", `节点/边数不对：${r["节点数"]}/${r["边数"]}`);
      return "3 节点 3 边";
    });
    await step("TC-E96", "图工具：起点与终点判定", async () => {
      const r = await labsRun("graph", "a->b\nb->c\na->c");
      ok(r["起点"] === "a", `起点不对：${r["起点"]}`);
      ok(r["终点"] === "c", `终点不对：${r["终点"]}`);
      return "起点 a / 终点 c";
    });
    await step("TC-E97", "图工具：无环图判定为 DAG", async () => {
      const r = await labsRun("graph", "a->b\nb->c\na->c");
      ok(r["是否有环"] === "否（DAG）", `无环判定不对：${r["是否有环"]}`);
      return "判定为 DAG";
    });
    await step("TC-E98", "图工具：成环输入如实报告", async () => {
      const r = await labsRun("graph", "a->b\nb->a");
      ok(r["是否有环"] === "是", `成环未识别：${r["是否有环"]}`);
      ok(r["图密度"] !== "", "图密度缺失");
      return "成环 → 是";
    });

    /* --- 路线图 4 条 --- */
    await step("TC-E99", "路线图工具：条目数与泳道数", async () => {
      const r = await labsRun("roadmap", "需求,2026-01-01,2026-01-10,0\n开发,2026-01-05,2026-01-20,1");
      ok(r["条目数"] === "2" && r["泳道数"] === "2", `条目/泳道不对：${r["条目数"]}/${r["泳道数"]}`);
      return "2 条目 / 2 泳道";
    });
    await step("TC-E100", "路线图工具：整体跨度计算", async () => {
      const r = await labsRun("roadmap", "需求,2026-01-01,2026-01-10,0\n开发,2026-01-05,2026-01-20,1");
      ok(r["整体跨度（天）"] === "19", `跨度不对：${r["整体跨度（天）"]}`);
      return "跨度 19 天";
    });
    await step("TC-E101", "路线图工具：里程碑与基线偏差", async () => {
      const r = await labsRun("roadmap", "需求,2026-01-01,2026-01-10,0,里程碑\n开发,2026-01-05,2026-01-20,1");
      ok(r["里程碑数"] === "1", `里程碑数不对：${r["里程碑数"]}`);
      ok(r["基线延期任务数"] === "0", `无偏移时延期数应为 0：${r["基线延期任务数"]}`);
      return "里程碑 1 / 延期 0";
    });
    await step("TC-E102", "路线图工具：单行输入不崩溃", async () => {
      const r = await labsRun("roadmap", "仅一条,2026-02-01,2026-02-03,0");
      ok(r["条目数"] === "1", `单行条目数不对：${r["条目数"]}`);
      ok(r["整体跨度（天）"] === "2", `单行跨度不对：${r["整体跨度（天）"]}`);
      return "单行 → 1 条目 / 2 天";
    });

    /* --- 容量规划 4 条 --- */
    await step("TC-E103", "容量工具：资源数与总负荷", async () => {
      const r = await labsRun("capacity", "张三,8,6\n李四,8,10");
      ok(r["资源数"] === "2" && r["总负荷（小时）"] === "16", `资源/负荷不对：${r["资源数"]}/${r["总负荷（小时）"]}`);
      return "2 资源 / 16 小时";
    });
    await step("TC-E104", "容量工具：超载识别与最忙资源", async () => {
      const r = await labsRun("capacity", "张三,8,6\n李四,8,10");
      ok(r["超载资源数"] === "1", `超载数不对：${r["超载资源数"]}`);
      ok(r["最忙资源"] === "李四", `最忙资源不对：${r["最忙资源"]}`);
      return "1 超载 / 最忙 李四";
    });
    await step("TC-E105", "容量工具：平均利用率", async () => {
      const r = await labsRun("capacity", "张三,8,6\n李四,8,10");
      ok(r["平均利用率"] !== "" && !/NaN/.test(r["平均利用率"]), `利用率无效：${r["平均利用率"]}`);
      return `平均利用率 ${r["平均利用率"]}`;
    });
    await step("TC-E106", "容量工具：全部不超载", async () => {
      const r = await labsRun("capacity", "张三,8,2\n李四,8,4");
      ok(r["超载资源数"] === "0", `应无超载：${r["超载资源数"]}`);
      return "0 超载";
    });

    /* --- 高级图表 4 条 --- */
    await step("TC-E107", "图表工具：数据点数", async () => {
      const r = await labsRun("charts", "2,4,4,6,8,10,12");
      ok(r["数据点"] === "7", `数据点数不对：${r["数据点"]}`);
      return "7 个数据点";
    });
    await step("TC-E108", "图表工具：归一化与累积和", async () => {
      const r = await labsRun("charts", "2,4,4,6,8,10,12");
      ok(r["归一化"].startsWith("[") && r["归一化"].endsWith("]"), `归一化格式不对：${r["归一化"]}`);
      ok(r["累积和"].startsWith("["), `累积和格式不对：${r["累积和"]}`);
      return "归一化 / 累积和均为数组字面量";
    });
    await step("TC-E109", "图表工具：分箱与滑动平均", async () => {
      const r = await labsRun("charts", "2,4,4,6,8,10,12");
      ok(r["分箱（3 箱）"].startsWith("["), `分箱格式不对：${r["分箱（3 箱）"]}`);
      ok(r["滑动平均（窗口 2）"].startsWith("["), `滑动平均格式不对：${r["滑动平均（窗口 2）"]}`);
      return "分箱 / 滑动平均可读";
    });
    await step("TC-E110", "图表工具：空输入给出可读提示", async () => {
      const r = await labsRun("charts", "");
      ok(r["提示"] === "请输入至少一个数值", `空输入提示不对：${r["提示"]}`);
      return "空输入 → 提示行";
    });

    /* --- 搜索索引 4 条 --- */
    await step("TC-E111", "搜索工具：查询词与文档数", async () => {
      const r = await labsRun("search", "看板\n实现看板拖拽\n完成看板筛选\n修复登录问题");
      ok(r["查询词"] === "看板", `查询词不对：${r["查询词"]}`);
      ok(r["文档数"] === "3", `文档数不对：${r["文档数"]}`);
      return "查询 看板 / 3 文档";
    });
    await step("TC-E112", "搜索工具：倒排索引词项数", async () => {
      const r = await labsRun("search", "看板\n实现看板拖拽\n完成看板筛选\n修复登录问题");
      ok(Number(r["索引词项数"]) > 0, `索引词项数无效：${r["索引词项数"]}`);
      ok(Number(r["命中数"]) >= 0, `命中数无效：${r["命中数"]}`);
      return `词项 ${r["索引词项数"]} / 命中 ${r["命中数"]}`;
    });
    await step("TC-E113", "搜索工具：中文二元分词", async () => {
      const r = await labsRun("search", "看板\n实现看板拖拽\n完成看板筛选\n修复登录问题");
      ok(r["分词"].startsWith("[") && r["分词"].includes("看板"), `分词结果不对：${r["分词"]}`);
      return "分词含查询词";
    });
    await step("TC-E114", "搜索工具：无命中文档时不崩溃", async () => {
      const r = await labsRun("search", "不存在的词\n只有一篇无关文档");
      ok(r["文档数"] === "1", `文档数不对：${r["文档数"]}`);
      ok(r["查询词"] === "不存在的词", `查询词回显不对：${r["查询词"]}`);
      return "无命中 → 结果仍完整";
    });

    /* --- 导出格式 4 条 --- */
    await step("TC-E115", "导出工具：slug 生成", async () => {
      const r = await labsRun("export", "季度复盘 Q4");
      ok(r["slug"] === "季度复盘-q4", `slug 不对：${r["slug"]}`);
      return r["slug"];
    });
    await step("TC-E116", "导出工具：Markdown 列表与词数", async () => {
      const r = await labsRun("export", "季度复盘 Q4");
      ok(r["Markdown 列表"].includes("- "), `列表格式不对：${r["Markdown 列表"]}`);
      ok(r["词数"] === "2", `词数不对：${r["词数"]}`);
      return `词数 ${r["词数"]}`;
    });
    await step("TC-E117", "导出工具：标题层级与 OPML", async () => {
      const r = await labsRun("export", "季度复盘 Q4");
      ok(r["标题层级"] === "2", `标题层级不对：${r["标题层级"]}`);
      ok(r["OPML"] !== "" && !/undefined/.test(r["OPML"]), `OPML 无效：${r["OPML"]}`);
      return "层级 2 / OPML 可读";
    });
    await step("TC-E118", "导出工具：空输入回退默认标题", async () => {
      const r = await labsRun("export", "");
      ok(r["标题"] === "未命名", `空输入未回退：${r["标题"]}`);
      return "空输入 → 未命名";
    });

    /* --- 数据校验 4 条 --- */
    await step("TC-E119", "校验工具：合法邮箱通过", async () => {
      const r = await labsRun("validate", "admin@example.com");
      ok(r["邮箱"] === "通过", `邮箱未通过：${r["邮箱"]}`);
      ok(r["非空"] === "通过", `非空未通过：${r["非空"]}`);
      return "邮箱 / 非空 通过";
    });
    await step("TC-E120", "校验工具：非法邮箱不通过", async () => {
      const r = await labsRun("validate", "not-an-email");
      ok(r["邮箱"] === "不通过", `非法邮箱被判通过：${r["邮箱"]}`);
      ok(r["HTTP(S) URL"] === "不通过", `非 URL 被判通过：${r["HTTP(S) URL"]}`);
      return "邮箱 / URL 不通过";
    });
    await step("TC-E121", "校验工具：YYYY-MM-DD 日期通过", async () => {
      const r = await labsRun("validate", "2026-01-05");
      ok(r["YYYY-MM-DD"] === "通过", `日期未通过：${r["YYYY-MM-DD"]}`);
      return "日期通过";
    });
    await step("TC-E122", "校验工具：十六进制色值通过", async () => {
      const r = await labsRun("validate", "#4f6ef7");
      ok(r["十六进制色值"] === "通过", `色值未通过：${r["十六进制色值"]}`);
      return "色值通过";
    });

    /* --- 通用工具 4 条 --- */
    await step("TC-E123", "通用工具：ISO 日期与加 7 天", async () => {
      const r = await labsRun("utils", "2026-01-05");
      ok(r["ISO 日期"] === "2026-01-05", `ISO 日期不对：${r["ISO 日期"]}`);
      ok(r["加 7 天"] === "2026-01-12", `加 7 天不对：${r["加 7 天"]}`);
      return "2026-01-05 / +7 = 2026-01-12";
    });
    await step("TC-E124", "通用工具：周末与周一起点", async () => {
      const r = await labsRun("utils", "2026-01-05");
      ok(r["是否周末"] === "否", `周一被判为周末：${r["是否周末"]}`);
      ok(/^\d{4}-\d{2}-\d{2}$/.test(r["所在周周一"]), `周一起点格式不对：${r["所在周周一"]}`);
      return `周一 ${r["所在周周一"]}`;
    });
    await step("TC-E125", "通用工具：slug / 反转 / 数字求和", async () => {
      const r = await labsRun("utils", "2026-01-05");
      ok(r["slug"] !== "" && r["反转"] !== "", `字符串工具无输出：${r["slug"]}/${r["反转"]}`);
      ok(!/NaN/.test(r["数字求和"]), `数字求和无效：${r["数字求和"]}`);
      return "字符串 / 数字工具可读";
    });
    await step("TC-E126", "通用工具：数组分块与字节格式化", async () => {
      const r = await labsRun("utils", "2026-01-05");
      ok(r["数组分块（2）"].startsWith("["), `分块格式不对：${r["数组分块（2）"]}`);
      ok(r["字节格式化"].includes("1"), `字节格式化不对：${r["字节格式化"]}`);
      ok(r["格式化百分比"] !== "", "百分比格式化缺失");
      return "分块 / 字节 / 百分比齐全";
    });

    /* --- 交互、键盘、样式与稳定性 4 条 --- */
    await step("TC-E127", "工具实验室：芯片键盘可聚焦且 aria-pressed 随切换", async () => {
      await labsOpen();
      await ev(`document.querySelector('#labChips [data-lab-tool="charts"]').click()`);
      await sleep(120);
      const s = JSON.parse(await ev(`JSON.stringify({
        active: [...document.querySelectorAll('#labChips .lab-chip')].filter(b=>b.classList.contains('active')).map(b=>b.dataset.labTool),
        pressed: [...document.querySelectorAll('#labChips .lab-chip')].filter(b=>b.getAttribute('aria-pressed')==='true').map(b=>b.dataset.labTool),
        focusable: document.querySelector('#labChips [data-lab-tool="charts"]').tabIndex
      })`));
      ok(s.active.length === 1 && s.active[0] === "charts", `高亮不对：${s.active}`);
      ok(s.pressed.length === 1 && s.pressed[0] === "charts", `aria-pressed 不对：${s.pressed}`);
      ok(s.focusable >= 0, "芯片不可键盘聚焦");
      return "高亮 / 语义 / 焦点一致";
    });
    await step("TC-E128", "工具实验室：结果区只读且行数与 data-rows 一致", async () => {
      await labsRun("validate", "admin@example.com");
      const s = JSON.parse(await ev(`JSON.stringify({
        rows: document.querySelectorAll('#labResult .lab-row').length,
        declared: Number(document.getElementById('labResult').dataset.rows),
        editables: document.querySelectorAll('#labOutput [contenteditable="true"]').length,
        inputs: document.querySelectorAll('#labOutput input, #labOutput textarea').length
      })`));
      ok(s.rows === s.declared && s.rows > 0, `行数不一致：${s.rows}/${s.declared}`);
      ok(s.editables === 0 && s.inputs === 0, "结果区出现了可编辑控件");
      return `${s.rows} 行只读结果`;
    });
    await step("TC-E129", "工具实验室：CSS 第 19～22 节样式真实生效", async () => {
      await labsOpen();
      const s = JSON.parse(await ev(`(()=>{
        const chip=document.querySelector('#labChips .lab-chip');
        const input=document.getElementById('labInput');
        const out=document.getElementById('labOutput');
        const cs=getComputedStyle(chip);
        return JSON.stringify({
          chipRadius: cs.borderRadius,
          chipCursor: cs.cursor,
          inputResize: getComputedStyle(input).resize,
          outOverflow: getComputedStyle(out).overflowY,
          rowGrid: document.querySelector('#labResult .lab-row') ? getComputedStyle(document.querySelector('#labResult .lab-row')).display : ''
        });
      })()`));
      ok(s.chipCursor === "pointer", `芯片 cursor 未生效：${s.chipCursor}`);
      ok(s.inputResize === "vertical", `输入框 resize 未生效：${s.inputResize}`);
      ok(s.outOverflow === "auto" || s.outOverflow === "scroll", `结果区 overflow 未生效：${s.outOverflow}`);
      return "芯片 / 输入 / 结果区样式生效";
    });
    await step("TC-E130", "工具实验室：切到其他页签再回来仍可用", async () => {
      await labsRun("formula", "a * 2 + 3");
      await ev(`document.querySelector('#hubTabs [data-tab="report"]').click()`);
      await sleep(160);
      ok((await ev(`!!document.getElementById('reportPreview')`)) === true, "周报页签未正常渲染");
      await ev(`document.querySelector('#hubTabs [data-tab="labs"]').click()`);
      await sleep(160);
      const rows = await labRows();
      ok(rows["求值结果（变量=2）"] === "7", `切回后结果丢失：${JSON.stringify(rows)}`);
      await ev(`document.getElementById('btnHubClose').click()`);
      await sleep(150);
      ok((await ev(`document.getElementById('hubModal').open`)) === false, "扩展中心未关闭");
      return "跨页签往返稳定 / 正常关闭";
    });


    await step("TC-E131", "审批：提交送审 → 驳回需理由 → 重提 → 通过", async () => {
      await ev(`document.getElementById('btnNewTask').click()`);
      await sleep(140);
      ok((await ev(`document.getElementById('taskApproval').hidden`)) === true, "新建任务不该显示审批区块");
      await ev(`(()=>{const g=id=>document.getElementById(id);g('fTitle').value='E2E审批任务';g('taskForm').dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));return 1})()`);
      await sleep(180);
      const openCard = `(()=>{const c=[...document.querySelectorAll('#board .card')].find(x=>x.querySelector('.card-title').textContent==='E2E审批任务');if(!c)return 'no-card';c.click();return 1})()`;
      ok((await ev(openCard)) === 1, "找不到审批用例卡片");
      await sleep(140);
      ok((await ev(`document.getElementById('taskApproval').hidden`)) === false, "已保存任务应显示审批区块");
      const badgeOf = `(()=>{const c=[...document.querySelectorAll('#board .card')].find(x=>x.querySelector('.card-title').textContent==='E2E审批任务');const b=c&&c.querySelector('.ap-chip');return b?b.textContent:''})()`;
      const act = (name, note) => `(()=>{const g=id=>document.getElementById(id);g('fApprovalAction').value='${name}';g('fApprovalNote').value=${JSON.stringify(note || "")};g('taskForm').dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));return 1})()`;

      await ev(act("submit"));
      await sleep(180);
      ok((await ev(badgeOf)) === "待审", `提交后徽标应为待审，实际「${await ev(badgeOf)}」`);

      // 驳回但不写理由：必须被拦在弹窗里，状态不变
      await ev(openCard);
      await sleep(140);
      await ev(act("reject", ""));
      await sleep(180);
      ok((await ev(`document.getElementById('taskModal').open`)) === true, "驳回未填理由却被保存");
      ok((await ev(badgeOf)) === "待审", "被拦下的驳回不该改状态");

      await ev(act("reject", "缺单测"));
      await sleep(180);
      ok((await ev(badgeOf)) === "已驳回", `驳回后徽标应为已驳回，实际「${await ev(badgeOf)}」`);

      await ev(openCard);
      await sleep(140);
      await ev(act("submit"));
      await sleep(180);
      await ev(openCard);
      await sleep(140);
      await ev(act("approve"));
      await sleep(180);
      ok((await ev(badgeOf)) === "已通过", `通过后徽标应为已通过，实际「${await ev(badgeOf)}」`);
      const state = await ev(`(()=>{const d=JSON.parse(localStorage.getItem('nexusboard.v1'));const t=d.tasks.find(x=>x.title==='E2E审批任务');return t&&t.approval?t.approval.state:'missing'})()`);
      ok(state === "approved", `快照里的审批状态应为 approved，实际 ${state}`);
      return "提交 / 驳回需理由 / 重提 / 通过均落地，且写入快照";
    });

    await step("TC-E132", "导出：XLSX 工作簿触发生成并给出提示", async () => {
      const errsBefore = cdp.consoleErrors.length;
      await ev(`document.getElementById('btnExportXlsx').click()`);
      await sleep(260);
      const toastText = await ev(`[...document.querySelectorAll('.toast')].map(t=>t.textContent).join('|')`);
      ok(/XLSX/.test(toastText), `未出现导出提示：${toastText}`);
      const fresh = cdp.consoleErrors.slice(errsBefore).filter((e) => !/favicon|404/i.test(e));
      ok(fresh.length === 0, `导出期间出现异常：${fresh.slice(0, 2).join(" | ")}`);
      return "点击导出即生成工作簿，无异常";
    });

    await step("TC-E133", "仪表盘布局：隐藏卡片 → 写入快照 → 重置恢复", async () => {
      await ev(`document.querySelector('[data-view="dashboard"]').click()`);
      await sleep(260);
      await ev(`document.getElementById('btnDashLayout').click()`);
      await sleep(160);
      ok((await ev(`document.getElementById('btnDashReset').hidden`)) === false, "进入布局态应出现重置按钮");
      ok((await ev(`document.querySelector('[data-card="cycle"] .card-tools') !== null`)) === true, "编辑态应生成工具条");

      await ev(`document.querySelector('[data-card="cycle"] [data-hide]').click()`);
      await sleep(240);
      ok((await ev(`document.querySelector('[data-card="cycle"]').hidden`)) === true, "隐藏后卡片应消失");
      ok((await ev(`document.querySelector('.hidden-cards').hidden`)) === false, "应出现「已隐藏」找回条");
      const saved = await ev(`(()=>{const d=JSON.parse(localStorage.getItem('nexusboard.v1'));return (d.dashboard&&d.dashboard.hidden||[]).join(',')})()`);
      ok(saved.includes("cycle"), `隐藏状态应写进快照，实际 ${saved}`);

      await ev(`document.getElementById('btnDashReset').click()`);
      await sleep(260);
      ok((await ev(`document.querySelector('[data-card="cycle"]').hidden`)) === false, "重置后卡片应回来");
      const after = await ev(`(()=>{const d=JSON.parse(localStorage.getItem('nexusboard.v1'));return (d.dashboard&&d.dashboard.hidden||[]).length})()`);
      ok(after === 0, `重置后快照里不该还有隐藏项，实际 ${after}`);
      return "隐藏 / 快照 / 重置三段都落地";
    });

    await step("TC-E134", "PWA 外壳：manifest 与 Service Worker 均可获取", async () => {
      const manifest = await ev(`(async()=>{const r=await fetch('manifest.webmanifest');const j=await r.json();return {status:r.status,name:j.name,icons:(j.icons||[]).length,display:j.display}})()`);
      ok(manifest.status === 200, `manifest 应可读，实际 ${manifest.status}`);
      ok(manifest.icons >= 3, `应声明多尺寸图标，实际 ${manifest.icons}`);
      ok(manifest.display === "standalone", `display 应为 standalone，实际 ${manifest.display}`);
      const sw = await ev(`fetch('sw.js').then(r=>r.status)`);
      ok(sw === 200, `sw.js 应可获取，实际 ${sw}`);
      const reg = await ev(`(async()=>{for(let i=0;i<40;i++){const rs=await navigator.serviceWorker.getRegistrations();if(rs.length)return rs.length;await new Promise(r=>setTimeout(r,100));}return 0})()`);
      ok(reg >= 1, "Service Worker 应已注册");
      return `manifest 可读（${manifest.icons} 个图标），SW 已注册 ${reg} 个`;
    });

    await step("TC-E135", "WebDAV 代理：非法协议被拒，地址不可达时给出可读错误，且「测试连接」真的走得通", async () => {
      const bad = await ev(`fetch('/__nexusboard/dav/read',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({url:'file:///C:/Windows/win.ini'})}).then(r=>r.json())`);
      ok(bad.ok === false && bad.error.code === "EURL", `file: 应被拒，实际 ${JSON.stringify(bad.error)}`);
      const unreachable = await ev(`fetch('/__nexusboard/dav/read',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({url:'https://127.0.0.1:1/nb.json'})}).then(r=>r.json())`);
      ok(unreachable.ok === false, "不可达地址应返回失败");
      ok(/连接|拒绝|超时/.test(unreachable.error.hint || ""), `错误提示应可读，实际「${unreachable.error.hint}」`);

      /* 光验 HTTP 层不够：probe 这类分支接没接进界面，只有真点一次「测试连接」才知道。
         地址故意指向本项目自己服务上的一个不存在的目录：
           · probe 走 PROPFIND → 404 → 退一步探父目录 → 也 404 → 报「目录不存在」
           · 若 probe 没接上、只走 read，则 404 会被当成「暂无数据」，报「连接成功」
         两种结果不同，所以这一条能唯一锁定 probe 真的被调用了。 */
      const wired = await ev(`(async()=>{
        const wait = (ms) => new Promise(r => setTimeout(r, ms));
        document.querySelector('#btnDataSource').click();
        await wait(150);
        const tab = document.querySelector('#dsTypes [data-ds="webdav"]');
        if (!tab) return { error: '弹窗里没有 webdav 类型' };
        tab.click();
        await wait(150);
        const url = document.querySelector('#dsFields [data-field="url"]');
        if (!url) return { error: '切换到 webdav 后没有地址输入框' };
        url.value = location.origin + '/__nexusboard/no-such-dir/state.json';
        const user = document.querySelector('#dsFields [data-field="username"]');
        if (user) user.value = 'nb';
        document.querySelector('#dsTest').click();
        for (let i = 0; i < 60; i += 1) {
          await wait(100);
          const el = document.querySelector('#dsStatus');
          const text = el ? el.textContent || '' : '';
          if (/连接失败|连接成功/.test(text)) {
            document.querySelector('#dsClose').click();
            return { text, kind: el.dataset.kind };
          }
        }
        document.querySelector('#dsClose').click();
        return { text: (document.querySelector('#dsStatus') || {}).textContent || '', kind: 'timeout' };
      })()`);
      ok(!wired.error, wired.error || "「测试连接」应能走完一轮");
      ok(/连接失败/.test(wired.text || ""), `目录不存在应报失败（报成功说明 probe 没接上），实际「${wired.text}」`);
      ok(/目录不存在/.test(wired.text || ""), `应指出是目录不存在，实际「${wired.text}」`);
      return "协议校验、网络错误、以及「测试连接」按钮的 probe 链路都走通了（按报错文案可区分 probe 与 read）";
    });

    await step("TC-E136", "大任务量：分批渲染生效，风险卡识别逾期", async () => {
      const seeded = await ev(`(() => {
        const KEY = "nexusboard.v1";
        const snap = JSON.parse(localStorage.getItem(KEY));
        const proj = snap.projects[0];
        const cols = snap.columns.filter(c => c.projectId === proj.id);
        const base = snap.tasks[0];
        const tasks = [];
        for (let i = 0; i < 900; i++) {
          tasks.push({ ...base, id: "bulk-" + i, projectId: proj.id, columnId: cols[i % cols.length].id,
            code: "B-" + i, title: "批量任务 " + i, due: "", completedAt: null, archived: false });
        }
        // 再放一条明确逾期的，验证风险卡不是摆设
        tasks.push({ ...base, id: "bulk-late", projectId: proj.id, columnId: cols[0].id,
          code: "B-LATE", title: "逾期示范", due: "2026-11-01", completedAt: null, archived: false });
        snap.tasks = tasks;
        // 前面的用例可能留下搜索词或优先级筛选；不清掉的话每列可见任务不到 120，分批不会触发
        snap.filters = { search: "", priority: "", tag: "", mine: false };
        // 前面用例建过别的项目，看板只画当前项目；不指向这里就一张卡也画不到
        snap.activeProjectId = proj.id;
        // 前面的用例可能把数据源切到 IndexedDB 了，那样重载后会从 IDB 读而不是这里灌的快照
        localStorage.setItem("nexusboard.datasource.v1", JSON.stringify({ type: "local", config: {} }));
        localStorage.setItem(KEY, JSON.stringify(snap));
        return tasks.length;
      })()`);
      ok(seeded === 901, `灌入任务数不对：${seeded}`);
      await cdp.send("Page.navigate", { url: `${BASE}/index.html` });
      await waitFor(async () => (await ev(`!!document.querySelector('#board .column')`)) === true, 12000, "看板重建");
      await sleep(400);

      const diag = JSON.parse(await ev(`JSON.stringify({
        cards: document.querySelectorAll('#board .card').length,
        cols: document.querySelectorAll('#board .column').length,
        perCol: [...document.querySelectorAll('#board .column')].map(c => c.querySelectorAll('.card').length),
        more: document.querySelectorAll('.column-more').length,
        total: JSON.parse(localStorage.getItem('nexusboard.v1')).tasks.length,
      })`));
      const cards = diag.cards;
      ok(cards < 901, `应分批渲染，实际一次性画了 ${cards} 张（列 ${diag.cols}，每列 ${diag.perCol.join("/")}，库内 ${diag.total}）`);
      ok(diag.more >= 1, `应出现「显示更多」按钮（列 ${diag.cols}，每列 ${diag.perCol.join("/")}，库内 ${diag.total}）`);

      await ev(`document.querySelector('.column-more').click()`);
      await sleep(300);
      const after = await ev(`document.querySelectorAll('#board .card').length`);
      ok(after > cards, `点开应多画一些，${cards} → ${after}`);

      await ev(`document.querySelector('[data-view="dashboard"]').click()`);
      await sleep(420);
      const risk = await ev(`JSON.stringify({items:document.querySelectorAll('#riskList .risk-item').length,text:document.getElementById('riskList').textContent})`);
      const parsed = JSON.parse(risk);
      ok(parsed.items >= 1, `风险卡应有条目，实际 ${parsed.items}`);
      ok(parsed.text.includes("逾期"), `应识别出逾期任务，实际「${parsed.text.slice(0, 60)}」`);
      return `分批生效（${cards} → ${after}），风险卡识别到 ${parsed.items} 条`;
    });

    await step("TC-E137", "交互层：按下有缩放反馈、卡片与项目可键盘操作、提示条悬停暂停", async () => {
      await ev(`document.querySelector('[data-view="board"]').click()`);
      await sleep(400);

      // 入场动画（.board-anim，900ms）期间，transform 由 keyframes 接管，:active 的
      // scale 会被压住——采样早了就会读到动画中途的 translateY，误判成「没有按下反馈」。
      // 所以先等这一批卡片动画结束（最多 1.2s），再去按。
      for (let i = 0; i < 24; i += 1) {
        const running = await ev(`document.querySelector('#board .card')?.getAnimations().length || 0`);
        if (!running) break;
        await sleep(50);
      }

      // ① 按下反馈：用真实鼠标按下，读 :active 期间的计算样式（不是加个类名自证）
      const pt = JSON.parse(await ev(`(()=>{const r=document.querySelector('#board .card').getBoundingClientRect();return JSON.stringify({x:Math.round(r.x+r.width/2),y:Math.round(r.y+Math.min(18,r.height/2))})})()`));
      await cdp.send("Input.dispatchMouseEvent", { type: "mouseMoved", x: pt.x, y: pt.y, buttons: 0 });
      await sleep(60);          // 悬停抬升是 180ms 过渡，先让它走到位，免得和按下过渡叠在一起
      await cdp.send("Input.dispatchMouseEvent", { type: "mousePressed", x: pt.x, y: pt.y, button: "left", buttons: 1, clickCount: 1 });
      // 按下后的过渡同样有 120ms，采样等它走完再读：读到中途的插值会误报
      let press = null;
      for (let i = 0; i < 8; i += 1) {
        await sleep(40);
        press = JSON.parse(await ev(`(()=>{const c=document.querySelector('#board .card');return JSON.stringify({t:getComputedStyle(c).transform,active:c.matches(':active'),hover:c.matches(':hover')})})()`));
        if (/matrix\(0\.9/.test(press.t)) break;
      }
      const pressed = press.t;
      await cdp.send("Input.dispatchMouseEvent", { type: "mouseReleased", x: pt.x, y: pt.y, button: "left", buttons: 0, clickCount: 1 });
      await sleep(120);
      ok(press.active, `鼠标按下时卡片没有进入 :active（hover=${press.hover}）`);
      ok(/matrix\(0\.9[0-9]/.test(pressed), `按下时卡片没有缩放反馈：${pressed}`);

      // ② 键盘打开卡片：Enter 应当和点击等价
      await ev(`document.getElementById('taskModal').close()`);
      const keyboard = JSON.parse(await ev(`(()=>{
        const card = document.querySelector('#board .card');
        const focusable = card.getAttribute('tabindex');
        card.focus();
        const focused = document.activeElement === card;
        card.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
        const opened = document.getElementById('taskModal').open === true;
        if (opened) document.getElementById('taskModal').close();
        return JSON.stringify({ focusable, focused, opened });
      })()`));
      ok(keyboard.focusable === "0" && keyboard.focused, `卡片不可聚焦：${JSON.stringify(keyboard)}`);
      ok(keyboard.opened, "卡片上按 Enter 没有打开任务详情");

      // ③ 项目列表键盘可达：Enter 切换项目，切换后焦点要跟着回来（侧栏是整块重绘的）
      const proj = JSON.parse(await ev(`(()=>{
        const items = [...document.querySelectorAll('#projectList li')];
        const before = JSON.parse(localStorage.getItem('nexusboard.v1')).activeProjectId;
        const target = items.find((n) => n.dataset.pid !== before);
        if (!target) return JSON.stringify({ items: items.length, switched: null });
        target.focus();
        target.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
        const after = JSON.parse(localStorage.getItem('nexusboard.v1')).activeProjectId;
        const refocused = document.activeElement && document.activeElement.dataset.pid === target.dataset.pid;
        // 切回原项目，不给后面的用例留视角
        const back = [...document.querySelectorAll('#projectList li')].find((n) => n.dataset.pid === before);
        if (back) back.click();
        return JSON.stringify({ items: items.length, switched: after === target.dataset.pid, refocused });
      })()`));
      ok(proj.items >= 1, "侧栏没有项目条目");
      if (proj.switched !== null) {
        ok(proj.switched, "项目条目上按 Enter 没有切换项目");
        ok(proj.refocused, "键盘切换项目后焦点丢了（侧栏重绘没有回填焦点）");
      }
      await sleep(200);

      // ④ 提示条悬停暂停：停在提示上超过 2.6 秒也不该消失，移开后才走完剩下的时间
      const themeBefore = await ev(`document.documentElement.dataset.theme`);
      await ev(`document.getElementById('btnTheme').click()`);
      await sleep(250);
      const paused = JSON.parse(await ev(`(()=>{
        const t = document.querySelector('#toastBox .toast:last-child');
        if (!t) return JSON.stringify({ exists: false });
        t.dispatchEvent(new MouseEvent('mouseenter'));
        return JSON.stringify({ exists: true });
      })()`));
      ok(paused.exists, "切换主题后没有出现提示条");
      await sleep(2750);          // 超过 2.6s：没暂停的话早该消失了
      const still = await ev(`document.querySelectorAll('#toastBox .toast').length`);
      ok(still > 0, "鼠标停在提示条上，它还是被定时器移除了（暂停没生效）");
      const gone = await ev(`(async()=>{
        const t = document.querySelector('#toastBox .toast');
        if (t) t.dispatchEvent(new MouseEvent('mouseleave'));
        await new Promise(r => setTimeout(r, 2500));   // 剩约 2.35s，留足余量
        return document.querySelectorAll('#toastBox .toast').length;
      })()`);
      ok(gone === 0, `移开鼠标后提示条没有走完剩余时间（还剩 ${gone} 条）`);
      if ((await ev(`document.documentElement.dataset.theme`)) !== themeBefore) {
        await ev(`document.getElementById('btnTheme').click()`);
        await sleep(250);
      }
      return "按下缩放 / 卡片 Enter / 项目 Enter 与焦点回填 / 提示条悬停暂停均生效";
    });

    await step("TC-E138", "登录层交互：密码可见性切换、演示账号一键填入", async () => {
      // E137 结束时是已登录状态，先退回登录层
      await ev(`document.getElementById('btnLogout').click();1`);
      await sleep(400);
      ok((await ev(`document.getElementById('authOverlay').hidden`)) === false, "退出后登录层应重新出现");

      // ① 眼睛按钮：type 在 password / text 之间切，aria-pressed 跟着走
      const t0 = await ev(`document.getElementById('loginPass').type`);
      await ev(`document.getElementById('btnTogglePass').click();1`);
      await sleep(120);
      const shown = JSON.parse(await ev(`JSON.stringify({type:document.getElementById('loginPass').type,pressed:document.getElementById('btnTogglePass').getAttribute('aria-pressed'),label:document.getElementById('btnTogglePass').getAttribute('aria-label'),plain:document.querySelector('#btnTogglePass .eye-off').hidden})`));
      ok(t0 === "password" && shown.type === "text" && shown.pressed === "true" && shown.plain === false, JSON.stringify(shown));
      await ev(`document.getElementById('btnTogglePass').click();1`);
      await sleep(120);
      const hidden2 = JSON.parse(await ev(`JSON.stringify({type:document.getElementById('loginPass').type,pressed:document.getElementById('btnTogglePass').getAttribute('aria-pressed')})`));
      ok(hidden2.type === "password" && hidden2.pressed === "false", JSON.stringify(hidden2));

      // ② 演示账号卡片：两个框都要写满，而且填的是能真正登进去的那组
      await ev(`document.getElementById('btnFillDemo').click();1`);
      await sleep(150);
      const filled = JSON.parse(await ev(`JSON.stringify({user:document.getElementById('loginUser').value,pass:document.getElementById('loginPass').value,focus:document.activeElement&&document.activeElement.id})`));
      ok(filled.user === "admin" && filled.pass === "Nexus@2026", JSON.stringify(filled));
      ok(filled.focus === "authSubmit", `填完焦点应落到登录按钮，实际：${filled.focus}`);

      // ③ 直接提交：不是「填了个好看但登不进去」的表单
      await ev(`document.getElementById('authForm').dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));1`);
      await waitFor(async () => (await ev(`document.getElementById('authOverlay').hidden`)) === true, 5000, "一键填入后登录");
      return "密码可见性切换、演示账号填入并登录均生效";
    });

    await step("TC-E18", "运行期间无未捕获异常", async () => {
      const errs = cdp.consoleErrors.filter((e) => !/favicon|404/i.test(e));
      ok(errs.length === 0, errs.slice(0, 3).join(" | "));
      return "控制台无未捕获异常";
    });
  } finally {
    const summary = {
      ranAt: new Date().toISOString(),
      base: BASE,
      total: results.length,
      passed: results.filter((r) => r.status === "PASS").length,
      failed: results.filter((r) => r.status === "FAIL").length,
      dialogs: cdp.dialogs,
      consoleErrors: cdp.consoleErrors,
      cases: results,
    };
    if (FILTERED) {
      console.log(`\n结果（选择性运行，已跳过 ${skipped} 条）：${summary.passed}/${summary.total} 通过；未写入 docs/e2e-results.json，未落截图`);
    } else {
      await fsp.writeFile(path.join(ROOT, "docs", "e2e-results.json"), JSON.stringify(summary, null, 2), "utf-8");
      console.log(`\n结果：${summary.passed}/${summary.total} 通过，报告 docs/e2e-results.json`);
    }
    cdp.close();
    killBrowserTree(child);
    server.close();
    await mockDb.close();
    try { await fsp.rm(PROFILE, { recursive: true, force: true }); } catch { /* 临时目录清理失败可忽略 */ }
  }
  if (results.some((r) => r.status === "FAIL")) process.exitCode = 1;
}

main().catch((err) => {
  console.error("E2E 启动失败：", err);
  process.exitCode = 1;
});
