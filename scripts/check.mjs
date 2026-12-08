#!/usr/bin/env node
/**
 * check — 一条命令回答「现在是不是好的」
 * 对应课程第 5 章（可验证的检查）与第 8 章（验证器：输出压成几行，失败即阻断）。
 * 只读，不修改任何文件。
 */
import { readdirSync, readFileSync, statSync, existsSync } from "node:fs";
import { join, relative, dirname, resolve, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { scanSecrets } from "./lib/rules.mjs";
import { checkHtml } from "./lib/html-structure.mjs";
import { AGENTS, AGENTS_ROOT, expectedAgentsName } from "./lib/agents-manifest.mjs";
import { scanColorLiterals, diffAgainstBaseline } from "./lib/css-colors.mjs";
import { KEYS } from "../src/utils/storage-keys.js";
import {
  countDataViews,
  extractServePort,
  extractTableFiles,
  toNumber,
  validateConsistency,
} from "./lib/agents-consistency.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
/* build / dist 是构建产物（npm run build:exe）：不参与 lint、不计入代码行数，否则「有没有打过包」会改变闸门结果 */
const SKIP_DIRS = new Set(["node_modules", ".git", ".workbuddy", "build", "dist"]);
const started = Date.now();
const rows = [];

function add(ok, label, detail) {
  rows.push({ ok, label, detail });
}

function walk(dir, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name)) continue;
      walk(join(dir, entry.name), out);
    } else {
      out.push(join(dir, entry.name));
    }
  }
  return out;
}

const allFiles = walk(ROOT);
const rel = (f) => relative(ROOT, f).replace(/\\/g, "/");
const jsFiles = allFiles.filter((f) => /\.m?js$/.test(f));
const codeFiles = allFiles.filter((f) => /\.(js|mjs|css|html)$/.test(f));

/* 1. 语法 */
const broken = [];
for (const file of jsFiles) {
  const r = spawnSync(process.execPath, ["--check", file], { encoding: "utf8" });
  if (r.status !== 0) broken.push(`${rel(file)}: ${(r.stderr || "").split("\n")[1] || "语法错误"}`);
}
add(broken.length === 0, "语法检查", broken.length ? broken[0] : `${jsFiles.length} 个 JS 文件全部通过`);

/* 2. 代码规模（口径：全部 .js/.mjs/.css/.html，不含 docs/ 下的文档样例页） */
const byExt = { ".js": 0, ".mjs": 0, ".css": 0, ".html": 0 };
const runtimeFiles = codeFiles.filter((f) => !rel(f).startsWith("docs/"));
for (const file of runtimeFiles) {
  byExt[extname(file)] += readFileSync(file, "utf8").split("\n").length;
}
const total = Object.values(byExt).reduce((a, b) => a + b, 0);
add(total > 0, "代码规模", `${total} 行（js ${byExt[".js"] + byExt[".mjs"]} / css ${byExt[".css"]} / html ${byExt[".html"]}，不含 docs）`);

/* 3. AGENTS 清单、命名与根文件长度
   清单只有一份：scripts/lib/agents-manifest.mjs（汇总生成器也读它）。
   这里额外验命名——原来只验「17 个路径是否存在」，于是新增目录时把文件写成
   AGENTS.md 或 AGENTS-js.md，只要没进清单就静默放过，汇总脚本也跟着漏。
   规则：根目录只能叫 AGENTS.md；子目录必须是 `AGENTS（目录路径，斜杠换横杠）.md`。 */
const missing = AGENTS.filter((p) => !existsSync(join(ROOT, p)));
const rootLines = existsSync(join(ROOT, AGENTS_ROOT))
  ? readFileSync(join(ROOT, AGENTS_ROOT), "utf8").split("\n").length
  : 0;
const naming = [];
const declared = new Set(AGENTS);
for (const r of allFiles.map(rel)) {
  if (!/(^|\/)AGENTS[^/]*\.md$/.test(r)) continue;
  const dir = r.includes("/") ? r.slice(0, r.lastIndexOf("/")) : "";
  const expected = dir ? `${dir}/${expectedAgentsName(dir)}` : AGENTS_ROOT;
  if (r !== expected) naming.push(`${r}（应为 ${expected}）`);
  if (!declared.has(r)) naming.push(`${r} 未登记在清单`);
}
// 每份都必须自报「规约版本 / 更新日期」：没有版本号就分不清手上这份是不是最新的，
// 而 AGENTS 恰恰是最容易被复制粘贴、然后在几处漂移的文档。
const VERSION_LINE = /^> 规约版本：v\d+\.\d+ ｜ 更新日期：\d{4}-\d{2}-\d{2}/m;
const unversioned = AGENTS.filter((p) => {
  const t = readFileSync(join(ROOT, p), "utf8");
  return !VERSION_LINE.test(t);
});
const agentsOk = missing.length === 0 && naming.length === 0 && unversioned.length === 0 && rootLines <= 300;
add(
  agentsOk,
  "AGENTS 清单",
  missing.length
    ? `缺少 ${missing.join("、")}`
    : naming.length
      ? naming.slice(0, 3).join("；")
      : unversioned.length
        ? `缺版本头：${unversioned.slice(0, 3).join("、")}`
        : `${AGENTS.length} 份齐全、命名合规、版本头在位，根文件 ${rootLines} 行（上限 300）`
);

/* 4. 占位模块必须自报家门（否则就是「第二种写法」）
   判据曾写成「前 12 行出现过『占位』二字」，于是「清除同构占位函数」这种
   反向声明也算通过——桩函数只要写一句「已清除占位」就能过关。
   现在要求正向标记：@placeholder 或标题里的「结构占位」；同时出现
   「清除 / 移除 / 去掉 …占位」视为自相矛盾，一样判失败。 */
const PLACEHOLDER_MARK = /@placeholder|结构占位/;
const PLACEHOLDER_DENIED = /(清除|移除|去掉|删除|不再保留)[^\r\n]{0,12}占位/;
const srcModules = allFiles.filter(
  (f) => rel(f).startsWith("src/") && /\.js$/.test(f) && !rel(f).endsWith("src/main.js") && !rel(f).includes("src/tests/")
);
const unmarked = srcModules.filter((f) => {
  const head = readFileSync(f, "utf8").split("\n").slice(0, 12).join("\n");
  if (!PLACEHOLDER_MARK.test(head)) return true;          // 没标记 = 第二种写法
  return PLACEHOLDER_DENIED.test(head);                   // 既标占位又说已清除 = 自相矛盾
});
add(unmarked.length === 0, "占位模块标注", unmarked.length ? unmarked.slice(0, 3).map(rel).join("、") : `${srcModules.length} 个模块均在文件头声明了占位状态`);

/* 5. 入口引用与缓存版本串 */
const indexHtml = readFileSync(join(ROOT, "index.html"), "utf8");
const cssTag = indexHtml.match(/href="(css\/[^"?]+)(?:\?v=([^"]+))?"/);
const jsTag = indexHtml.match(/src="(src\/main\.js)(?:\?v=([^"]+))?"/);
const appImport = readFileSync(join(ROOT, "src/main.js"), "utf8").match(/import\("\.\.\/(js\/app\.js)(?:\?v=([^"]+))?"\)/);
const refs = [cssTag, jsTag, appImport];
const missingRefs = refs.filter((m) => !m || !existsSync(join(ROOT, m[1]))).map((m) => (m ? m[1] : "未找到引用"));
const versions = [...new Set(refs.filter(Boolean).map((m) => m[2] || "无"))];
const refsOk = missingRefs.length === 0 && versions.length === 1;

/* 5b. 同一文件不得有两种加载写法。
   浏览器按 URL 缓存模块：`lib/x.js?v=a` 与 `lib/x.js` 是两个模块实例，顶层代码会各跑一遍。
   这不是理论问题——2026-12-08 全仓体检时 6 个模块被双份加载（dag / approval /
   dashboard-layout / import-draft / recurrence / storage-keys）。当时它们只有常量，
   没有状态可分裂，但任何一天有人在顶层加一个缓存，两个实例就会各存一份。
   版本串只准出现在入口链：index.html → src/main.js → js/app.js。 */
const moduleGraph = (() => {
  const seenFile = new Map(); // 文件 → 它被请求过的 URL 集合
  const seenUrl = new Set();
  const queue = [["src/main.js", "src/main.js"]];
  while (queue.length) {
    const [file, url] = queue.pop();
    if (!existsSync(join(ROOT, file))) continue;
    if (!seenFile.has(file)) seenFile.set(file, new Set());
    seenFile.get(file).add(url);
    const text = readFileSync(join(ROOT, file), "utf8");
    for (const m of text.matchAll(/(?:import|export)[^;\n]*?from\s*["']([^"']+)["']|import\(\s*["']([^"']+)["']\s*\)/g)) {
      const raw = m[1] || m[2];
      if (!raw || !raw.startsWith(".")) continue;
      const spec = raw.split("?")[0];
      const abs = normalize(join(dirname(file), spec)).replace(/\\/g, "/");
      const nextUrl = `${abs}?${raw.split("?")[1] || ""}`;
      if (seenUrl.has(nextUrl)) continue;
      seenUrl.add(nextUrl);
      queue.push([abs, nextUrl]);
    }
  }
  const dupes = [];
  for (const [file, urls] of seenFile) if (urls.size > 1) dupes.push(`${file} 被以 ${urls.size} 种写法加载`);
  return { files: seenFile.size, dupes };
})();

add(
  refsOk && moduleGraph.dupes.length === 0,
  "入口与版本串",
  missingRefs.length
    ? `引用缺失：${missingRefs.join("、")}`
    : versions.length > 1
      ? `版本串不一致：${versions.join(" / ")}`
      : moduleGraph.dupes.length
        ? `模块被重复加载：${moduleGraph.dupes.slice(0, 3).join("；")}`
        : `index.html + main.js 共 3 处引用，版本串 ${versions[0]}；${moduleGraph.files} 个可达模块各只有一种写法`
);

/* 6. 零外链（硬约束：不引 CDN、不引外部字体） */
const external = [];
for (const file of [join(ROOT, "index.html"), join(ROOT, "css/style.css"), join(ROOT, "js/app.js")]) {
  const text = readFileSync(file, "utf8");
  if (/(?:src|href)\s*=\s*["']https?:\/\//.test(text)) external.push(`${rel(file)} 资源引用`);
  if (/@import\s+(?:url\()?["']?https?:\/\//.test(text)) external.push(`${rel(file)} @import`);
}
add(external.length === 0, "零外部依赖", external.length ? external.join("、") : "无 CDN / 外部字体 / 外部脚本");

/* 7. 安全：仓库无密钥；导出不带凭据 */
const TEXT_EXT = new Set([".js", ".mjs", ".css", ".html", ".json", ".md", ".yml", ".yaml", ".txt", ".env", ".example"]);
const secretHits = [];
for (const file of allFiles) {
  if (!TEXT_EXT.has(extname(file).toLowerCase()) && !rel(file).includes(".env")) continue;
  if (/\.test\.mjs$/.test(rel(file))) continue; // 单元测试里是刻意写的假密钥样本
  const hits = scanSecrets(readFileSync(file, "utf8"));
  if (hits.length) secretHits.push(`${rel(file)}（${hits.join("、")}）`);
}
const appJs = readFileSync(join(ROOT, "js/app.js"), "utf8");
const exportStart = appJs.indexOf('$("#btnExport").onclick');
const exportEnd = appJs.indexOf('$("#btnImport").onclick');
const exportBody = exportStart >= 0 && exportEnd > exportStart ? appJs.slice(exportStart, exportEnd) : "";
const exportLeak = exportBody ? /datasource|DS_KEY|account|token/i.test(exportBody) : false;
const exportMissing = !exportBody;
add(
  secretHits.length === 0 && !exportLeak && !exportMissing,
  "安全边界",
  secretHits.length
    ? `疑似密钥：${secretHits.join("；")}`
    : exportMissing
      ? "未找到导出实现的代码块，无法校验导出载荷"
      : exportLeak
        ? "导出函数里出现了凭据或数据源配置"
        : "仓库无密钥；导出仅含 projects / columns / tasks"
);

/* 8. 端到端：结果存在、全绿、且晚于源码改动
   CI 上没有浏览器，E2E 由提交前本地跑；那里只核对「报告全绿且条数够」，
   不拿 mtime 判新鲜度——checkout 出来的文件 mtime 全是当前时间，判了必红。
   本地仍严格：改了 js / css / index.html 就必须重跑。 */
const inCi = process.env.CI === "true" || process.env.CI === "1";
let e2eOk = false;
let e2eDetail = "缺少 docs/e2e-results.json";
const reportPath = join(ROOT, "docs/e2e-results.json");
if (existsSync(reportPath)) {
  const report = JSON.parse(readFileSync(reportPath, "utf8"));
  const sources = ["js/app.js", "css/style.css", "index.html"].map((p) => statSync(join(ROOT, p)).mtimeMs);
  const newest = Math.max(...sources);
  const ranAt = Date.parse(report.ranAt || 0);
  if (report.failed > 0 || report.passed !== report.total) {
    e2eDetail = `报告为 ${report.passed}/${report.total}，failed ${report.failed}`;
  } else if (!inCi && (!ranAt || ranAt + 2000 < newest)) {
    e2eDetail = "源码比报告新，需重跑 node src/tests/e2e-run.mjs";
  } else if (report.total < 20) {
    e2eDetail = `用例数 ${report.total}，少于约定的 20 条`;
  } else {
    e2eOk = true;
    e2eDetail = inCi
      ? `${report.passed}/${report.total} 通过（CI 不校验新鲜度：E2E 需本机浏览器）`
      : `${report.passed}/${report.total} 通过，报告晚于源码改动`;
  }
}
add(e2eOk, "端到端回归", e2eDetail);

/* 9. 规格完整性：每份规格有元信息、有验收标准、AC 编号全局唯一 */
const specDir = join(ROOT, "docs/specs");
const specFiles = existsSync(specDir) ? readdirSync(specDir).filter((f) => /^SPEC-.+\.md$/.test(f)).sort() : [];
const specIssues = [];
const acRows = [];
const specStatus = new Map();
for (const name of specFiles) {
  const text = readFileSync(join(specDir, name), "utf8");
  const meta = text.match(/^> 规格编号：(SPEC-\d{2}) ｜ 状态：(\S+) ｜/m);
  if (!meta) {
    specIssues.push(`${name} 缺少元信息行`);
    continue;
  }
  if (!["草稿", "已评审", "已实现", "已废弃"].includes(meta[2])) specIssues.push(`${name} 状态取值非法：${meta[2]}`);
  specStatus.set(meta[1], meta[2]);
  const found = [...text.matchAll(/^\| (AC-\d{2}-\d{2}) \| (FR-[A-Z0-9]+) \| .+? \| (TC-E\d+|MANUAL) \|$/gm)];
  if (!found.length) specIssues.push(`${name} 没有任何验收标准`);
  for (const m of found) {
    if (!acRows.some((r) => r.ac === m[1])) acRows.push({ ac: m[1], fr: m[2], tc: m[3], spec: name });
    else specIssues.push(`AC 编号重复：${m[1]}`);
  }
}
add(
  specFiles.length > 0 && specIssues.length === 0,
  "规格完整性",
  specFiles.length === 0
    ? "docs/specs 下没有规格文件"
    : specIssues.length
      ? specIssues.slice(0, 3).join("；")
      : `${specFiles.length} 份规格、${acRows.length} 条验收标准，编号唯一`
);

/* 10. 追溯完整性：每条 AC 在矩阵中有且只有一行；引用的用例存在；锚点文件存在 */
let traceOk = false;
let traceDetail = "缺少 docs/traceability.md";
const tracePath = join(ROOT, "docs/traceability.md");
if (existsSync(tracePath)) {
  const text = readFileSync(tracePath, "utf8");
  const rowsT = [...text.matchAll(/^\| (AC-\d{2}-\d{2}) \| (FR-[A-Z0-9]+) \| ([^|]+?) \| `([^`]+)` \|/gm)].map((m) => ({
    ac: m[1],
    fr: m[2],
    tc: m[3].trim(),
    anchor: m[4].trim(),
  }));
  const problems = [];
  const seen = new Set();
  for (const r of rowsT) {
    if (seen.has(r.ac)) problems.push(`${r.ac} 重复`);
    seen.add(r.ac);
    const spec = acRows.find((s) => s.ac === r.ac);
    if (!spec) problems.push(`${r.ac} 不在任何规格中`);
    else if (spec.tc !== r.tc) problems.push(`${r.ac} 用例不一致（规格 ${spec.tc} / 矩阵 ${r.tc}）`);
    const file = r.anchor.split("·")[0].trim();
    if (!existsSync(join(ROOT, file))) problems.push(`${r.ac} 锚点文件不存在：${file}`);
  }
  const missingRows = acRows.filter((s) => !seen.has(s.ac)).map((s) => s.ac);
  if (missingRows.length) problems.push(`矩阵缺行：${missingRows.slice(0, 5).join("、")}`);
  const caseIds = new Set(
    existsSync(join(ROOT, "docs/e2e-results.json"))
      ? JSON.parse(readFileSync(join(ROOT, "docs/e2e-results.json"), "utf8")).cases.map((c) => c.id)
      : []
  );
  for (const r of rowsT) {
    if (r.tc !== "MANUAL" && !caseIds.has(r.tc)) problems.push(`${r.ac} 引用了不存在的用例 ${r.tc}`);
  }
  traceOk = problems.length === 0;
  traceDetail = problems.length ? problems.slice(0, 3).join("；") : `${rowsT.length} 条 AC 全部可追溯（规格 / 用例 / 代码锚点）`;
}
add(traceOk, "追溯矩阵", traceDetail);

/* 11. 变更记录：四节齐全、通道与状态合法、已完成的记录不留「待补」 */
const chgDir = join(ROOT, "docs/changes");
const chgFiles = existsSync(chgDir) ? readdirSync(chgDir).filter((f) => /^CHG-.+\.md$/.test(f)).sort() : [];
const chgIssues = [];
for (const name of chgFiles) {
  const text = readFileSync(join(chgDir, name), "utf8");
  const meta = text.match(/^> 变更编号：(CHG-\S+) ｜ 通道：(\S+) ｜ 状态：(\S+) ｜/m);
  if (!meta) {
    chgIssues.push(`${name} 缺少元信息行`);
    continue;
  }
  if (!["trivial", "normal", "major"].includes(meta[2])) chgIssues.push(`${name} 通道非法：${meta[2]}`);
  if (!["进行中", "已完成", "已废弃"].includes(meta[3])) chgIssues.push(`${name} 状态非法：${meta[3]}`);
  for (const h of ["一、为什么", "二、改什么", "三、怎么验证", "四、结果"]) {
    if (!text.includes(`## ${h}`)) chgIssues.push(`${name} 缺「${h}」`);
  }
  if (meta[3] === "已完成" && /待补|TODO/.test(text.slice(text.indexOf("## 四、结果")))) {
    chgIssues.push(`${name} 标记已完成但结果段仍是待补`);
  }
}
add(
  chgIssues.length === 0,
  "变更记录",
  chgIssues.length ? chgIssues.slice(0, 3).join("；") : `${chgFiles.length} 条记录格式完整`
);

/* 12. 启动器契约：应用窗口必须与启动它的进程脱钩
   单实例分支开完窗口就 exit(0)；若子进程不是 detached，窗口会被一起带走，
   表现是「双击后窗口闪一下就没了」。这一步就是拦住这个回归的。 */
const servePath = join(ROOT, "scripts/serve.mjs");
let launchOk = false;
let launchDetail = "缺少 scripts/serve.mjs";
if (existsSync(servePath)) {
  const txt = readFileSync(servePath, "utf8");
  const spawnBlock = txt.slice(txt.indexOf("function spawnAppWindow"), txt.indexOf("function openTab"));
  const existStart = txt.indexOf("if (running) {");
  const existBlock = existStart >= 0 ? txt.slice(existStart, txt.indexOf("} else {", existStart)) : "";
  const issues = [];
  if (!/detached:\s*true/.test(spawnBlock)) issues.push("应用窗口未设 detached，父进程退出会带走窗口");
  if (!/child\.unref\(\)/.test(spawnBlock)) issues.push("应用窗口缺少 child.unref()");
  if (!/setTimeout\(\(\)\s*=>\s*process\.exit\(0\)/.test(existBlock)) issues.push("单实例分支不是延时退出");
  launchOk = issues.length === 0;
  launchDetail = issues.length ? issues.join("；") : "窗口 detached + unref，单实例分支延时退出";
}
add(launchOk, "启动器", launchDetail);

/* 13. AGENTS 与运行时事实一致：视图数 / 快照版本 / 端口 / E2E 条数 / 占位行加总 */
const readText = (p) => (existsSync(join(ROOT, p)) ? readFileSync(join(ROOT, p), "utf8") : "");
const agentsTexts = Object.fromEntries(AGENTS.map((p) => [p, readText(p)]));
const e2eTotal = existsSync(reportPath) ? JSON.parse(readFileSync(reportPath, "utf8")).total : 0;

/* 护栏扩展所需的事实：单测实际条数、js/lib 表格与文件、规格/变更/AC 数 */
const unitFiles = allFiles.filter((f) => {
  const r = rel(f);
  if (!r.endsWith(".test.mjs")) return false;
  if (r.startsWith("scripts/lib/")) return true;
  if (!r.startsWith("src/tests/")) return false;
  const base = r.slice("src/tests/".length);
  return base.startsWith("lib-") || base.endsWith("-protocol.test.mjs") || base === "db-api.test.mjs";
});
const unitActualTotal = unitFiles.reduce(
  (sum, f) => sum + [...readFileSync(f, "utf8").matchAll(/^test\(/gm)].length,
  0
);
const libDir = join(ROOT, "js/lib");
const libActualFiles = existsSync(libDir)
  ? readdirSync(libDir)
      .filter((f) => /\.m?js$/.test(f))
      .concat(readdirSync(join(libDir, "query")).filter((f) => /\.m?js$/.test(f)).map((f) => `query/${f}`))
  : [];
const libTableFiles = extractTableFiles(agentsTexts["js/lib/AGENTS（js-lib）.md"]);
const specClaimMatch = agentsTexts["AGENTS.md"].match(/([一二三四五六七八九十\d]+)份规格/);
const specClaimsFlat = specClaimMatch && toNumber(specClaimMatch[1]) !== null
  ? { "AGENTS.md": toNumber(specClaimMatch[1]) }
  : {};
const rootAcClaim = agentsTexts["AGENTS.md"].match(/(\d+)\s*条验收标准/);
const rootChgClaim = agentsTexts["AGENTS.md"].match(/(\d+)\s*条记录/);

const consistency = validateConsistency({
  viewCount: countDataViews(readText("index.html")).count,
  viewTexts: agentsTexts,
  versionTexts: {
    "AGENTS.md": agentsTexts["AGENTS.md"],
    "js/AGENTS（js）.md": agentsTexts["js/AGENTS（js）.md"],
  },
  docPortTexts: agentsTexts,
  servePort: extractServePort(readText("scripts/serve.mjs")),
  e2eTotal,
  e2eTexts: agentsTexts,
  placeholderTexts: Object.fromEntries(
    AGENTS.filter((p) => /src\/(core|data|utils)\//.test(p)).map((p) => [p, agentsTexts[p]])
  ),
  codeTotal: total,
  unitBreakdownText: agentsTexts["AGENTS.md"].split("\n").find((l) => l.includes("npm run test:unit")) || "",
  unitActualTotal,
  libTableFiles,
  libActualFiles,
  specCount: specFiles.length,
  specClaims: specClaimsFlat,
  changeCount: chgFiles.length,
  changeClaims: rootChgClaim ? { "AGENTS.md": Number(rootChgClaim[1]) } : {},
  acCount: acRows.length,
  acClaims: rootAcClaim ? { "AGENTS.md": Number(rootAcClaim[1]) } : {},
});
add(
  consistency.ok,
  "AGENTS 一致性",
  consistency.ok
    ? `视图 / 版本 / 端口 / E2E / 占位行均一致（${consistency.metrics.viewCount} 视图、${consistency.metrics.e2eTotal} E2E）`
    : consistency.problems.slice(0, 3).join("；")
);

/* 14. 代码规约：键名出处唯一、CSS 颜色不越基线
   两条都是「文档里写了、但没人守」的约定，现在各有一条机器判据：
   - 键名：`"nexusboard.*"` 只准出现在 src/utils/storage-keys.js。散着写的后果
     不是报错，是「写进去的键和读出来的键不是同一个」，表现为数据莫名丢失。
     测试里的键名是夹具，故意写死，因此不参与本项。
   - 颜色：css 字面量按基线冻结，只拦新增。全量改造是另一件事（要做视觉回归），
     基线让「新代码不许再记新账」这件事今天就能成立。 */
const KEY_FILE = "src/utils/storage-keys.js";
const keyHits = [];
for (const file of allFiles) {
  const r = rel(file);
  if (!/\.m?js$/.test(r)) continue;
  if (r === KEY_FILE || r.startsWith("src/tests/") || /\.test\.mjs$/.test(r) || r.startsWith("scripts/")) continue;
  const text = readFileSync(file, "utf8");
  text.replace(/\r\n?/g, "\n").split("\n").forEach((line, i) => {
    for (const m of line.matchAll(/["'](nexusboard\.[a-z0-9.-]+)["']/g)) keyHits.push(`${r}:${i + 1} ${m[1]}`);
  });
}
const cssPath = join(ROOT, "css/style.css");
const basePath = join(ROOT, "scripts/lib/color-baseline.json");
const colorHits = existsSync(cssPath) ? scanColorLiterals(readFileSync(cssPath, "utf8")) : [];
const colorBase = existsSync(basePath) ? JSON.parse(readFileSync(basePath, "utf8")) : {};
const colorOver = diffAgainstBaseline(colorHits, colorBase).over;
const ruleProblems = [
  ...keyHits.map((h) => `键名应集中到 ${KEY_FILE}：${h}`),
  ...colorOver.map((h) => `css/style.css:${h.line} 新增颜色字面量 ${h.literal}（基线 ${h.allowed} 次），改用 var(--token)`),
];
add(
  ruleProblems.length === 0,
  "代码规约",
  ruleProblems.length
    ? ruleProblems.slice(0, 3).join("；")
    : `键名出处唯一（${Object.keys(KEYS).length} 个键），CSS 颜色 ${colorHits.length} 处全在基线内`
);

/* 15. 文档结构：标签配平 / id 唯一 / 站内锚点可达
   这一类问题眼睛看不出来：少一个 </div>，浏览器自己收尾，页面照样能看；
   目录指向不存在的 #anchor，只是点了没反应。全仓 .html 都查，含 docs/ 下的长文。 */
const htmlPages = allFiles.filter((f) => rel(f).endsWith(".html"));
const structure = { problems: [], tags: 0, ids: 0 };
for (const file of htmlPages) {
  const result = checkHtml(readFileSync(file, "utf8"));
  structure.tags += result.stats.tags;
  structure.ids += result.stats.ids;
  for (const p of result.problems) structure.problems.push(`${rel(file)}:${p.line} ${p.message}`);
  for (const d of result.duplicates) structure.problems.push(`${rel(file)}:${d.line} id="${d.id}" 重复`);
  for (const d of result.deadAnchors) structure.problems.push(`${rel(file)}:${d.line} 锚点 #${d.anchor} 没有对应的 id`);
}
add(
  structure.problems.length === 0,
  "文档结构",
  structure.problems.length
    ? structure.problems.slice(0, 3).join("；")
    : `${htmlPages.length} 个页面标签配平，id 唯一（${structure.ids} 个），站内锚点全部可达`
);

/* 输出：一行一项，最后一行汇总 */
let failed = 0;
for (const row of rows) {
  if (!row.ok) failed += 1;
  console.info(`${row.ok ? "[OK]  " : "[FAIL]"} ${row.label} · ${row.detail}`);
}
const seconds = ((Date.now() - started) / 1000).toFixed(1);
console.info(`\n${failed ? `check: ${failed} 项未通过` : "check: 全部通过"}（${rows.length} 项，${seconds}s）`);
process.exit(failed ? 1 : 0);
