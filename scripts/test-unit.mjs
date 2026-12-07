#!/usr/bin/env node
/**
 * test-unit — 零依赖单测发现器
 *
 * npm 脚本里不写 shell glob：Windows 的 cmd.exe 不会展开通配符，
 * 新增测试文件会静默漏跑。这里按命名约定扫描，再交给 node --test。
 *
 * 收录：
 *   scripts/lib/*.test.mjs
 *   src/tests/lib-*.test.mjs
 *   src/tests/*-protocol.test.mjs
 *   src/tests/db-api.test.mjs
 * 不收录 src/tests/*.test.js —— 那些是结构占位模块，不是 node:test 格式。
 */
import { readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

function list(dir, filter) {
  const full = join(ROOT, dir);
  return readdirSync(full)
    .filter((f) => filter(f) && f.endsWith(".mjs"))
    .sort()
    .map((f) => join(dir, f));
}

const files = [
  ...list("scripts/lib", (f) => f.endsWith(".test.mjs")),
  ...list("src/tests", (f) => f.startsWith("lib-") && f.endsWith(".test.mjs")),
  ...list("src/tests", (f) => f.endsWith("-protocol.test.mjs")),
  "src/tests/db-api.test.mjs",
];

if (!files.length) {
  console.error("test-unit: 没有发现任何单测文件");
  process.exit(1);
}

const result = spawnSync(process.execPath, ["--test", ...files], {
  cwd: ROOT,
  stdio: "inherit",
});
process.exit(result.status ?? 1);
