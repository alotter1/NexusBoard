#!/usr/bin/env node
/**
 * lint — 零依赖静态检查
 * 规则集见 scripts/lib/rules.mjs；测试与工具脚本允许 console.log。
 */
import { readdirSync, readFileSync } from "node:fs";
import { join, relative, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { lintText, scanPureApi, scanImports } from "./lib/rules.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
/* build / dist 是构建产物（npm run build:exe）：不参与 lint、不计入代码行数，否则「有没有打过包」会改变闸门结果 */
const SKIP_DIRS = new Set(["node_modules", ".git", ".workbuddy", "build", "dist"]);
const slash = (p) => p.replace(/\\/g, "/");
const LIB_ROOT = slash(join(ROOT, "js/lib"));
const UTILS_ROOT = slash(join(ROOT, "src/utils"));
const JS_ROOT = slash(join(ROOT, "js"));
// 纯逻辑只能落在两层：js/lib 的领域逻辑，与 src/utils 的通用纯函数。
// 再往上是 src/features、src/components、js/app.js——那些会碰 DOM，碰了就不纯。
const PURE_ROOTS = [LIB_ROOT, UTILS_ROOT];
const inPureRoots = (target) => PURE_ROOTS.some((r) => target === r || target.startsWith(`${r}/`));

function walk(dir, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name)) continue;
      walk(join(dir, entry.name), out);
    } else if (/\.m?js$/.test(entry.name)) {
      out.push(join(dir, entry.name));
    }
  }
  return out;
}

const files = walk(ROOT)
  .filter((f) => {
    const rel = relative(ROOT, f).replace(/\\/g, "/");
    // 规则表本身写着规则字面量；测试用例故意写入坏代码
    return rel !== "scripts/lib/rules.mjs" && !/\.test\.mjs$/.test(rel);
  })
  .sort();
let problems = 0;

for (const file of files) {
  const rel = relative(ROOT, file).replace(/\\/g, "/");
  const allowConsoleLog = rel.startsWith("scripts/") || rel.includes("src/tests");
  const allowEval = allowConsoleLog;
  const text = readFileSync(file, "utf8");
  for (const issue of lintText(text, { allowConsoleLog, allowEval })) {
    problems += 1;
    const where = issue.line ? `${rel}:${issue.line}` : rel;
    console.error(`${where}  ${issue.rule}  ${issue.message}`);
  }

  // 纯逻辑层护栏：js/lib 不许碰宿主 API，依赖也不许往上摸
  // 方向固定为 lib → src/utils（更底层的纯函数），反向一律不许：
  // src/utils 引 js/lib 会立刻形成环，js/lib 引 app.js 等于纯层直接调界面。
  if (rel.startsWith("js/lib/")) {
    for (const hit of scanPureApi(text)) {
      problems += 1;
      console.error(`${rel}:${hit.line}  lib-dom  ${hit.token} 是宿主 API；纯逻辑层只收值返回结果，DOM 与存储在 js/app.js 或 src/utils/`);
    }
    for (const hit of scanImports(text)) {
      if (!hit.spec.startsWith(".")) {
        problems += 1;
        console.error(`${rel}:${hit.line}  lib-external  import "${hit.spec}" 不是相对路径；纯逻辑层只能引 js/lib 或 src/utils（零依赖）`);
        continue;
      }
      const target = slash(resolve(dirname(file), hit.spec));
      if (!inPureRoots(target)) {
        problems += 1;
        console.error(`${rel}:${hit.line}  lib-upward  import "${hit.spec}" 指到纯逻辑层之外；只能 lib → lib 或 lib → src/utils，不许反向到界面`);
      }
    }
  }

  // 反向：src/utils 是比 js/lib 更底层的一层，它引 js/lib 就是环
  if (rel.startsWith("src/utils/")) {
    for (const hit of scanImports(text)) {
      if (!hit.spec.startsWith(".")) continue;
      const target = slash(resolve(dirname(file), hit.spec));
      if (target.startsWith(`${JS_ROOT}/`)) {
        problems += 1;
        console.error(`${rel}:${hit.line}  utils-upward  import "${hit.spec}" 引到了 js/；src/utils 在依赖图底部，引 js/lib 会成环`);
      }
    }
  }
}

if (problems) {
  console.error(`\nlint: ${problems} 个问题（${files.length} 个文件）`);
  process.exit(1);
}
console.info(`lint: 0 个问题（${files.length} 个文件）`);
