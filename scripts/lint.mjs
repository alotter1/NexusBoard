#!/usr/bin/env node
/**
 * lint — 零依赖静态检查
 * 规则集见 scripts/lib/rules.mjs；测试与工具脚本允许 console.log。
 */
import { readdirSync, readFileSync } from "node:fs";
import { join, relative, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { lintText } from "./lib/rules.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SKIP_DIRS = new Set(["node_modules", ".git", ".workbuddy"]);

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
}

if (problems) {
  console.error(`\nlint: ${problems} 个问题（${files.length} 个文件）`);
  process.exit(1);
}
console.info(`lint: 0 个问题（${files.length} 个文件）`);
