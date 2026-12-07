import test from "node:test";
import assert from "node:assert/strict";
import {
  toNumber,
  countDataViews,
  extractViewClaims,
  extractVersionClaims,
  extractDocPorts,
  extractServePort,
  extractE2eClaims,
  extractPlaceholderSums,
  extractUnitBreakdown,
  extractTableFiles,
  validateConsistency,
} from "./agents-consistency.mjs";

test("toNumber：阿拉伯数字与中文数量词", () => {
  assert.equal(toNumber("12"), 12);
  assert.equal(toNumber("九"), 9);
  assert.equal(toNumber("十"), 10);
  assert.equal(toNumber("十一"), 11);
  assert.equal(toNumber("十二"), 12);
  assert.equal(toNumber("二"), 2);
  assert.equal(toNumber("未知"), null);
});

test("countDataViews：按值去重并排序", () => {
  const html = '<button data-view="board"></button><section data-view="db"></section><button data-view="board"></button>';
  assert.deepEqual(countDataViews(html), { count: 2, views: ["board", "db"] });
});

test("extractViewClaims：识别「十个视图」与「十视图」", () => {
  const claims = extractViewClaims({ a: "覆盖十个视图", b: "九视图回归" });
  assert.deepEqual(claims.map((c) => c.count), [10, 9]);
});

test("extractViewClaims：识别阿拉伯数字写法", () => {
  const claims = extractViewClaims({ a: "共 10 个视图，含数据库" });
  assert.equal(claims.length, 1);
  assert.equal(claims[0].count, 10);
});

test("validateConsistency：视图数漂移被拦下", () => {
  const r = validateConsistency({ viewCount: 10, viewTexts: { a: "九个视图" } });
  assert.equal(r.ok, false);
  assert.match(r.problems[0], /视图数漂移/);
});

test("extractVersionClaims：兼容加粗的 Markdown 数字", () => {
  const claims = extractVersionClaims({ root: "快照 `version` 当前为 **6**", js: "快照 `version` 当前为 6" });
  assert.deepEqual(claims.map((c) => c.version), [6, 6]);
});

test("validateConsistency：版本不一致被拦下", () => {
  const r = validateConsistency({
    versionTexts: { root: "version 当前为 6", js: "version 当前为 4" },
  });
  assert.equal(r.ok, false);
  assert.match(r.problems[0], /快照版本不一致/);
});

test("extractDocPorts：抽出文档里的 localhost 端口", () => {
  const claims = extractDocPorts({ a: "http://localhost:8017/index.html", b: "localhost:8000" });
  assert.deepEqual(claims.map((c) => c.port), [8017, 8000]);
});

test("extractServePort：从 START_PORT 默认值解析", () => {
  assert.equal(extractServePort('const START_PORT = Number(process.env.PORT || 8017);'), 8017);
  assert.equal(extractServePort("没有端口定义"), null);
});

test("validateConsistency：端口漂移被拦下", () => {
  const r = validateConsistency({
    servePort: 8017,
    docPortTexts: { a: "localhost:8000" },
  });
  assert.equal(r.ok, false);
  assert.match(r.problems[0], /端口漂移/);
});

test("extractE2eClaims：覆盖比值、加粗项数与「N 个端到端用例」", () => {
  const claims = extractE2eClaims({
    a: "要求 72/72 通过",
    b: "E2E 72/72 全过",
    c: "**72 项**用例",
    d: "**72** 个端到端用例",
    e: "单测 256/256 通过",
  });
  assert.equal(claims.length, 4);
  assert.ok(claims.every((c) => c.count === 72));
});

test("validateConsistency：E2E 条数漂移被拦下", () => {
  const r = validateConsistency({
    servePort: 8017,
    e2eTotal: 72,
    e2eTexts: { a: "要求 56/56 通过" },
  });
  assert.equal(r.ok, false);
  assert.match(r.problems[0], /E2E 条数漂移/);
});

test("extractPlaceholderSums：按模块数乘以单行估算加总", () => {
  const claims = extractPlaceholderSums({
    a: "6 个模块，各约 800 行",
    b: "10 个数据模块（示例），各约 1000 行",
  });
  assert.deepEqual(claims.map((c) => c.sum), [4800, 10000]);
});

test("validateConsistency：占位行数加总超过代码总量被拦下", () => {
  const r = validateConsistency({
    servePort: 8017,
    placeholderTexts: { a: "10 个模块，各约 3000 行" },
    codeTotal: 23152,
  });
  assert.equal(r.ok, false);
  assert.match(r.problems[0], /占位行数加总/);
});

test("extractUnitBreakdown：抽出声明总数与逐项分解并加总", () => {
  const r = extractUnitBreakdown("node --test，39 条）——工具链规则 8、查询表达式 16、快照差异 15。");
  assert.equal(r.total, 39);
  assert.equal(r.sum, 39);
  assert.deepEqual(r.parts, [8, 16, 15]);
});

test("extractTableFiles：只取表格中反引号包裹的 js 文件", () => {
  const files = extractTableFiles("| `dag.js` | 依赖图 |\n| `query/lexer.js` | 词法 |\n| 文字 | 不算 |");
  assert.deepEqual(files, ["dag.js", "query/lexer.js"]);
});

test("validateConsistency：单测分解加总与声明不符被拦下", () => {
  const r = validateConsistency({
    unitBreakdownText: "工具链规则 8、查询表达式 16。",
    unitActualTotal: 24,
  });
  assert.equal(r.ok, false);
  assert.ok(r.problems.some((p) => /单测分解加总/.test(p)));
});

test("validateConsistency：单测实际用例与声明不符被拦下", () => {
  const r = validateConsistency({
    unitBreakdownText: "工具链规则 8、查询表达式 16。",
    unitActualTotal: 25,
  });
  assert.equal(r.ok, false);
  assert.ok(r.problems.some((p) => /实际用例/.test(p)));
});

test("validateConsistency：js/lib 表格文件与真实文件不符被拦下", () => {
  const r = validateConsistency({
    libTableFiles: ["dag.js", "dag.js", "old.js"],
    libActualFiles: ["dag.js", "new.js"],
  });
  assert.equal(r.ok, false);
  assert.ok(r.problems.some((p) => /js\/lib 表格与文件不符/.test(p)));
});

test("validateConsistency：规格 / 变更 / AC 跨文件声明漂移被拦下", () => {
  const r = validateConsistency({
    specCount: 19,
    specClaims: { root: "十八份规格", docs: "19 份规格" },
    changeCount: 25,
    changeClaims: { root: "24 条记录" },
    acCount: 372,
    acClaims: { root: "369 条 AC" },
  });
  assert.equal(r.ok, false);
  assert.ok(r.problems.some((p) => /规格数量漂移/.test(p)));
  assert.ok(r.problems.some((p) => /变更记录数量漂移/.test(p)));
  assert.ok(r.problems.some((p) => /AC 数量漂移/.test(p)));
});

test("validateConsistency：全部一致时通过并给出指标", () => {
  const r = validateConsistency({
    viewCount: 10,
    viewTexts: { root: "十个视图" },
    versionTexts: { root: "version 当前为 6", js: "version 当前为 6" },
    servePort: 8017,
    docPortTexts: { css: "http://localhost:8017/index.html" },
    e2eTotal: 72,
    e2eTexts: { js: "要求 72/72 通过" },
    placeholderTexts: { core: "结构占位，行数以 check 为准" },
    codeTotal: 23152,
  });
  assert.equal(r.ok, true);
  assert.deepEqual(r.problems, []);
  assert.equal(r.metrics.viewCount, 10);
  assert.deepEqual(r.metrics.versions, [6]);
  assert.equal(r.metrics.placeholderSum, 0);
});
