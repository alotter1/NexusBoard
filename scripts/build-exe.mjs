#!/usr/bin/env node
/**
 * build-exe — 把整个应用打包成单文件 NexusBoard.exe（Node SEA）
 *
 * 为什么需要它：交付场景里「双击就能跑」的最后一公里。评审机器上可能没有 Node，
 * 也可能有但不知道 npm 怎么用。这个脚本把 Node 运行时、服务端与全部前端资源
 * 压进一个 exe，双击后自解压到 %LOCALAPPDATA%\NexusBoard\app-<指纹>\ 再起服务。
 *
 * 依赖边界（重要）：
 *   - 产物运行时零依赖：exe 里已经带了 Node，不需要本机装 Node / npm / Python。
 *   - 构建时需要一次网络：注入器 postject 用 npx 拉取（约 1 MB）。它只在构建期用，
 *     不进任何运行路径，也不写进 package.json 的 dependencies。
 *     见 docs/decisions.md 的决策记录；红线「零第三方依赖」约束的是运行时。
 *
 * 用法：
 *   npm run build:exe                完整构建 + 冒烟（起 exe、请求首页、校验后收掉）
 *   node scripts/build-exe.mjs --no-smoke   只构建，不启动
 *   node scripts/build-exe.mjs --out=dist/NexusBoard.exe  指定产物路径
 */
import { createHash } from "node:crypto";
import { spawn, spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const BUILD = join(ROOT, "build");
const argv = process.argv.slice(2);
const smoke = !argv.includes("--no-smoke");
const outArg = argv.find((a) => a.startsWith("--out="));
const OUT = outArg ? resolve(ROOT, outArg.slice(6)) : join(BUILD, "NexusBoard.exe");

/** 打进 exe 的目录与单文件；docs 与测试不进包（不影响运行，省 1 MB） */
const DIRS = ["css", "js", "src", "scripts", "icons"];
const FILES = ["index.html", "manifest.webmanifest", "sw.js"];
const SKIP = [/^src\/tests\//, /^scripts\/build-exe\.mjs$/, /\.DS_Store$/, /^scripts\/make-icons\.mjs$/];

const log = (msg) => console.log(`[build:exe] ${msg}`);
const fail = (msg) => {
  console.error(`[build:exe] 失败：${msg}`);
  process.exit(1);
};

function walk(dir, acc = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const abs = join(dir, entry.name);
    if (entry.isDirectory()) walk(abs, acc);
    else acc.push(abs);
  }
  return acc;
}

function collect() {
  const rels = [];
  for (const d of DIRS) {
    const abs = join(ROOT, d);
    if (!existsSync(abs)) fail(`缺少目录 ${d}`);
    for (const file of walk(abs)) rels.push(relative(ROOT, file).replace(/\\/g, "/"));
  }
  for (const f of FILES) {
    if (!existsSync(join(ROOT, f))) fail(`缺少文件 ${f}`);
    rels.push(f);
  }
  return rels.filter((r) => !SKIP.some((re) => re.test(r))).sort();
}

/* ---------- 1. 收集并压缩资源 ---------- */

if (!existsSync(join(ROOT, "index.html"))) fail("不在项目根目录运行");
mkdirSync(BUILD, { recursive: true });

const rels = collect();
const map = {};
let raw = 0;
for (const rel of rels) {
  const buf = readFileSync(join(ROOT, rel));
  raw += buf.length;
  map[rel] = buf.toString("base64");
}
const payloadJson = JSON.stringify(map);
const payload = gzipSync(Buffer.from(payloadJson, "utf8"), { level: 9 });
const fingerprint = createHash("sha256").update(payload).digest("hex").slice(0, 12);
log(`打包 ${rels.length} 个文件，原始 ${(raw / 1048576).toFixed(2)} MB → 压缩 ${(payload.length / 1024).toFixed(0)} KB，指纹 ${fingerprint}`);

/* ---------- 2. 生成 CJS 入口（SEA 主脚本只能是 CommonJS） ---------- */

const boot = `"use strict";
/* 由 scripts/build-exe.mjs 生成，不要手改。运行时职责：
   1) 把内嵌资源解到 %LOCALAPPDATA%\\NexusBoard\\app-<指纹>\\（同指纹只解一次）
   2) 以 --app 方式加载 serve.mjs，之后的逻辑与 npm start 完全一致 */
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");
const zlib = require("node:zlib");
const { pathToFileURL } = require("node:url");

const PAYLOAD = "${payload.toString("base64")}";
const FINGERPRINT = "${fingerprint}";

function targetDir() {
  const base = process.env.LOCALAPPDATA || path.join(os.homedir(), "AppData", "Local");
  return path.join(base, "NexusBoard", "app-" + FINGERPRINT);
}

function ensureExtracted() {
  const dir = targetDir();
  const marker = path.join(dir, ".ready");
  if (fs.existsSync(marker)) return dir;
  if (fs.existsSync(dir)) fs.rmSync(dir, { recursive: true, force: true });
  const files = JSON.parse(zlib.gunzipSync(Buffer.from(PAYLOAD, "base64")).toString("utf8"));
  for (const rel of Object.keys(files)) {
    const abs = path.join(dir, rel);
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.writeFileSync(abs, Buffer.from(files[rel], "base64"));
  }
  fs.writeFileSync(marker, new Date().toISOString());
  return dir;
}

(async () => {
  const dir = ensureExtracted();
  const args = process.argv.slice(2);
  // 冒烟测试（--selftest --no-open）不能弹窗，也不能被当成正常启动
  if (!args.includes("--no-open") && !args.includes("--selftest")) process.argv.push("--app");
  await import(pathToFileURL(path.join(dir, "scripts", "serve.mjs")).href);
})().catch((err) => {
  const msg = err && err.message ? err.message : String(err);
  process.stderr.write("[NexusBoard] 启动失败：" + msg + "\\n");
  process.exitCode = 1;
});
`;

const bootPath = join(BUILD, "boot.cjs");
writeFileSync(bootPath, boot, "utf8");

const seaConfig = {
  main: bootPath.replace(/\\/g, "/"),
  output: join(BUILD, "sea-prep.blob").replace(/\\/g, "/"),
  disableExperimentalSEAWarning: true,
};
const seaConfigPath = join(BUILD, "sea-config.json");
writeFileSync(seaConfigPath, JSON.stringify(seaConfig, null, 2), "utf8");

/* ---------- 3. 生成 SEA blob ---------- */

const blob = spawnSync(process.execPath, ["--experimental-sea-config", seaConfigPath], {
  cwd: ROOT,
  encoding: "utf8",
});
if (blob.status !== 0) fail(`生成 SEA blob 失败：${blob.stderr || blob.stdout}`);
const blobSize = statSync(seaConfig.output).size;
log(`SEA blob ${(blobSize / 1048576).toFixed(2)} MB`);

/* ---------- 4. 复制 node 可执行文件并注入 ---------- */

copyFileSync(process.execPath, OUT);
log(`已复制运行时 ${process.execPath}`);

const inject = spawnSync(
  "npx",
  [
    "--yes",
    "postject",
    OUT,
    "NODE_SEA_BLOB",
    seaConfig.output,
    "--sentinel-fuse",
    "NODE_SEA_FUSE_fce680ab2cc467b6e072b8b5df1996b2",
  ],
  { cwd: ROOT, encoding: "utf8", shell: true }
);
if (inject.status !== 0) {
  fail(`注入失败（首次构建需要网络拉 postject）：\n${inject.stderr || inject.stdout}`);
}
const outSize = statSync(OUT).size;
log(`已注入 → ${relative(ROOT, OUT).replace(/\\/g, "/")}（${(outSize / 1048576).toFixed(1)} MB）`);

/* ---------- 5. 冒烟：真的起一次服务 ---------- */

async function smokeTest() {
  const tmp = join(BUILD, "smoke-tmp");
  rmSync(tmp, { recursive: true, force: true });
  mkdirSync(tmp, { recursive: true });
  const port = 8137;
  let logs = "";
  const child = spawn(OUT, ["--selftest", "--no-open"], {
    cwd: BUILD,
    env: { ...process.env, PORT: String(port), TEMP: tmp, TMP: tmp },
    windowsHide: true,
  });
  child.stdout.on("data", (d) => (logs += d.toString()));
  child.stderr.on("data", (d) => (logs += d.toString()));

  const deadline = Date.now() + 30000;
  let ok = false;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/index.html`);
      const body = await res.text();
      if (res.status === 200 && body.includes("NexusBoard")) {
        ok = true;
        break;
      }
    } catch {
      /* 还没起来 */
    }
    await new Promise((r) => setTimeout(r, 400));
  }
  child.kill();
  spawnSync("taskkill", ["/PID", String(child.pid), "/T", "/F"], { stdio: "ignore" });
  rmSync(tmp, { recursive: true, force: true });
  if (!ok) fail(`冒烟失败：exe 起来了但首页没响应。日志：\n${logs.slice(0, 1200)}`);
  log("冒烟通过：exe 启动后首页 200，且页面标题含 NexusBoard");
}

if (smoke) await smokeTest();

log(`完成。产物：${OUT}`);
log("提示：exe 是未签名的（Node 官方可执行文件签名在注入时失效），首次运行 SmartScreen 可能拦一次，选「更多信息 → 仍要运行」。");
