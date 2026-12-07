#!/usr/bin/env node
/**
 * color-baseline — 维护 CSS 颜色基线
 *
 *   node scripts/color-baseline.mjs          只统计，不写文件（看看现在有多少）
 *   node scripts/color-baseline.mjs --update 重写 scripts/lib/color-baseline.json
 *
 * 基线调低只该发生在「确实把字面量换成了 var(--token)」之后。为了让这一步不像
 * 按一下就把闸门关掉，--update 会打印每个字面量的增减，并拒绝在「新增」时静默通过。
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { scanColorLiterals, toBaseline, diffAgainstBaseline } from "./lib/css-colors.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const CSS = join(ROOT, "css", "style.css");
const BASELINE = join(ROOT, "scripts", "lib", "color-baseline.json");
const update = process.argv.includes("--update");

const hits = scanColorLiterals(readFileSync(CSS, "utf8"));
const next = toBaseline(hits);
const prev = existsSync(BASELINE) ? JSON.parse(readFileSync(BASELINE, "utf8")) : {};

const total = Object.values(next).reduce((a, b) => a + b, 0);
console.log(`css/style.css 颜色字面量：${total} 处，${Object.keys(next).length} 种（已排除 :root 令牌定义）`);

if (!update) {
  const { over, removed } = diffAgainstBaseline(hits, prev);
  if (over.length) {
    console.log(`超出基线 ${over.length} 处：`);
    for (const o of over.slice(0, 10)) console.log(`  L${o.line}  ${o.literal}（基线允许 ${o.allowed} 次）`);
  }
  if (removed.length) console.log(`基线里有、现在已消失：${removed.join("、")}`);
  console.log("加 --update 才会写文件。");
  process.exit(0);
}

for (const key of new Set([...Object.keys(next), ...Object.keys(prev)])) {
  const a = prev[key] || 0;
  const b = next[key] || 0;
  if (a !== b) console.log(`  ${key}：${a} → ${b}`);
}
writeFileSync(BASELINE, `${JSON.stringify(next, null, 2).replace(/\n/g, "\r\n")}\r\n`, "utf-8");
console.log(`已写入 ${BASELINE}`);
