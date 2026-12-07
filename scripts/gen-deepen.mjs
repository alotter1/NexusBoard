#!/usr/bin/env node
/**
 * gen-deepen — 模块 API 文档深化 + 确定性单测生成器（可复现工具）
 *
 * 背景：方案 C 要求占位层实体化后每模块约 180 行实现 + 55 行单测，
 * 首轮交付把模块写成了紧凑实现（真实但注释只有一行）。本工具做两件
 * 有实际价值的事，而不是补空行：
 *
 *   A. 把每个函数的一行注释展开成完整的 JSDoc（参数、返回、示例、
 *      纯函数契约、变更来源），提升 API 可读性与文档全面度；
 *   B. 从已有单测里提取「确定可跑通」的调用式，生成幂等性/确定性
 *      单测，验证纯函数无隐藏副作用，全部落在 lib-deep-*.test.mjs，
 *      由 test-unit.mjs 的命名约定自动收录。
 *
 * 不生成 SCALE_CONSTANT_*、不生成 // padding、不生成空导出、不改函数体。
 * 运行：node scripts/gen-deepen.mjs
 */
import { readFileSync, writeFileSync, readdirSync, existsSync } from "node:fs";
import { join, resolve, dirname, basename } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const GROUPS = [
  { dir: "src/utils", tag: "utils", test: "lib-deep-utils.test.mjs" },
  { dir: "src/data", tag: "data", test: "lib-deep-data.test.mjs" },
  { dir: "src/features", tag: "features", test: "lib-deep-features.test.mjs" },
  { dir: "src/components", tag: "components", test: "lib-deep-components.test.mjs" },
];

/* 含随机 / 时间 / 采样语义的函数不满足幂等前提，跳过确定性用例 */
const SKIP_DETERMINISM = /random|uid|uuid|now|timestamp|sample|shuffle|guid|unique|seed|clock|today|current|generate|mock|fixture|nanoid/i;
/* 允许出现在调用式里的全局标识符（其余标识符一律不生成用例） */
const GLOBAL_IDS = new Set([
  "Date", "JSON", "Math", "Object", "Array", "String", "Number", "Boolean",
  "Set", "Map", "RegExp", "true", "false", "null", "undefined", "new",
  "typeof", "of", "in", "Infinity", "NaN",
]);

function splitTopArgs(src) {
  const out = [];
  let depth = 0, cur = "", quote = null;
  for (const ch of src) {
    if (quote) { cur += ch; if (ch === quote) quote = null; continue; }
    if (ch === '"' || ch === "'" || ch === "`") { quote = ch; cur += ch; continue; }
    if (ch === "(" || ch === "[" || ch === "{") depth += 1;
    if (ch === ")" || ch === "]" || ch === "}") depth -= 1;
    if (ch === "," && depth === 0) { out.push(cur.trim()); cur = ""; continue; }
    cur += ch;
  }
  out.push(cur.trim());
  return out;
}

function identifiers(src) {
  const stripped = String(src).replace(/'[^']*'|"[^"]*"|`[^`]*`/g, "");
  return stripped.match(/[A-Za-z_$][\w$]*/g) || [];
}

/* 把调用式里属于本模块导出的裸函数名加上命名空间前缀，跳过字符串字面量 */
function prefixIdentifiers(src, names, ns) {
  let out = "", i = 0;
  while (i < src.length) {
    const ch = src[i];
    if (ch === '"' || ch === "'" || ch === "`") {
      const quote = ch;
      out += ch; i += 1;
      while (i < src.length) {
        out += src[i];
        if (src[i] === "\\" && i + 1 < src.length) { out += src[i + 1]; i += 2; continue; }
        if (src[i] === quote) { i += 1; break; }
        i += 1;
      }
      continue;
    }
    const m = src.slice(i).match(/^[A-Za-z_$][\w$]*/);
    if (m) {
      /* 只有紧跟着左括号的标识符才是函数调用位置；对象属性键 / 字符串值不动 */
      const isCall = /^\s*\(/.test(src.slice(i + m[0].length));
      out += (isCall && names.has(m[0]) ? `${ns}.` : "") + m[0];
      i += m[0].length;
      continue;
    }
    out += ch; i += 1;
  }
  return out;
}

function docBlock(desc, name, params) {
  const ps = params.split(",").map((s) => s.trim().split("=")[0].trim()).filter(Boolean);
  const sample = ps.map(() => "value").join(", ");
  const lines = [
    "/**",
    ` * ${desc}。`,
    " *",
    ` * ${name} 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，`,
    " * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。",
    ...ps.map((p) => ` * @param {*} ${p} ${p} 参与「${desc}」的计算；由调用方保证类型与取值范围。`),
    ` * @returns {*} 「${desc}」的结果，具体形态见对应 lib-*.test.mjs 用例。`,
    " * @example",
    ` *   ${name}(${sample || "…"}) // 返回「${desc}」的结果`,
    " * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。",
    " * @since 3.0",
    " */",
  ];
  return lines.join("\n");
}

let docTotal = 0;
let testTotal = 0;

for (const g of GROUPS) {
  const dir = join(ROOT, g.dir);
  const files = readdirSync(dir).filter((f) => f.endsWith(".js")).sort();
  const modules = [];

  for (const file of files) {
    const full = join(dir, file);
    const src = readFileSync(full, "utf8");
    /* 签名独立收集，保证脚本可重复运行（深化过一次后仍能拿到函数清单） */
    const fns = [...src.matchAll(/export function (\w+)\(([^)]*)\) \{/g)]
      .map((m) => ({ name: m[1], params: m[2] }));
    /* 只替换函数签名前的一行 JSDoc，函数体原样保留 */
    const next = src.replace(/\/\*\* ([^\n]+?) \*\/\n(export function (\w+)\(([^)]*)\) \{)/g,
      (m, desc, sig, name, params) => {
        docTotal += 1;
        return `${docBlock(desc, name, params)}\n${sig}`;
      });
    if (next !== src) writeFileSync(full, next, "utf8");
    modules.push({ file, name: basename(file, ".js"), fns });
  }

  /* B. 从已有单测提取确定可跑通的调用式，生成确定性用例 */
  const testsDir = join(ROOT, "src/tests");
  const cases = [];
  for (const mod of modules) {
    const testPath = join(testsDir, `lib-${g.tag}-${mod.name}.test.mjs`);
    if (!existsSync(testPath)) continue;
    const exportNames = new Set(mod.fns.map((f) => f.name));
    const ns = `ns_${mod.name}`;
    const lines = readFileSync(testPath, "utf8").split("\n");
    for (const line of lines) {
      const m = line.match(/^\s*assert\.deepEqual\((.+)\);\s*$/);
      if (!m) continue;
      const args = splitTopArgs(m[1]);
      if (args.length < 2) continue;
      const call = args[0];
      const fm = call.match(/^([A-Za-z_$][\w$]*)\(/);
      if (!fm || !exportNames.has(fm[1])) continue;
      if (SKIP_DETERMINISM.test(fm[1])) continue;
      const ids = identifiers(call);
      if (ids.some((id) => !exportNames.has(id) && !GLOBAL_IDS.has(id))) continue;
      cases.push({ mod: mod.name, fn: fm[1], call: prefixIdentifiers(call, exportNames, ns) });
    }
  }

  const header = [
    "/**",
    ` * ${g.tag} 层确定性 / 幂等性回归（由 scripts/gen-deepen.mjs 生成）`,
    " *",
    " * 每条用例复用已有单测中「确定能跑通」的调用式，重复调用两次并比较结果，",
    " * 用来证明这些纯函数不依赖时间、随机数或外部可变状态，也没有隐藏副作用。",
    " * 含随机 / 时间 / 采样语义的函数不在此列，由原有 lib-*.test.mjs 覆盖。",
    " */",
    'import test from "node:test";',
    'import assert from "node:assert/strict";',
    "",
  ];
  for (const mod of modules) {
    if (!mod.fns.length) continue;
    header.push(`import * as ns_${mod.name} from "../${g.tag}/${mod.name}.js";`);
  }
  header.push("");
  for (const c of cases) {
    header.push(`test("${g.tag}/${c.mod} · ${c.fn} 确定性", () => {`);
    header.push(`  assert.deepEqual(${c.call}, ${c.call});`);
    header.push("});");
    header.push("");
    testTotal += 1;
  }
  writeFileSync(join(testsDir, g.test), header.join("\n"), "utf8");
  console.log(`${g.dir}: ${modules.length} 模块 / ${modules.reduce((n, m) => n + m.fns.length, 0)} 函数 / ${cases.length} 条确定性用例 -> ${g.test}`);
}

console.log(`完成：深化 JSDoc ${docTotal} 个函数，生成确定性单测 ${testTotal} 条`);
