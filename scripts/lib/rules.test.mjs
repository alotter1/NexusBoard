import test from "node:test";
import assert from "node:assert/strict";
import { scanSecrets, isMarkedPlaceholder, lintText, countCodeLines, scanInnerHtml, scanPureApi, scanImports } from "./rules.mjs";

test("scanSecrets 认出常见密钥形状", () => {
  assert.deepEqual(scanSecrets('const k = "sk-abcdefghijklmnopqrstuvwxyz";'), ["OpenAI 风格密钥"]);
  assert.deepEqual(scanSecrets("const id = 'AKIAIOSFODNN7EXAMPLE';"), ["AWS Access Key"]);
  assert.deepEqual(scanSecrets('const t = "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxIn0.sig";'), ["JWT 令牌"]);
});

test("scanSecrets 不误报普通文本", () => {
  assert.deepEqual(scanSecrets('const name = "sk-short";'), []);
  assert.deepEqual(scanSecrets('localStorage.getItem("nexusboard.v1");'), []);
  assert.deepEqual(scanSecrets("eyJhbGciOiJIUzI1NiJ9 只是一段文字"), []);
});

test("isMarkedPlaceholder 只看文件头 12 行", () => {
  assert.equal(isMarkedPlaceholder("/*\n * modal — UI 组件占位模块\n */\nexport const x = 1;"), true);
  assert.equal(isMarkedPlaceholder("// @placeholder\nexport const x = 1;"), true);
  const far = "// 真实逻辑\n" + "const a = 1;\n".repeat(20) + "// 占位\n";
  assert.equal(isMarkedPlaceholder(far), false);
});

test("lintText 抓住 var / console.log / 松等号", () => {
  const issues = lintText("var a = 1;\nconsole.log(a);\nif (a == 1) {}\n");
  const rules = issues.map((i) => i.rule);
  assert.ok(rules.includes("no-var"));
  assert.ok(rules.includes("no-console-log"));
  assert.ok(rules.includes("eqeqeq"));
});

test("lintText 不把字符串里的 != / == 当成松等号", () => {
  assert.deepEqual(lintText('const ops = ["!=", ">=", "=="];\n'), []);
  assert.deepEqual(lintText('toast(`已忽略 ${n} 个 != 条件`);\n'), []);
});

test("lintText 放行 == null 与测试脚本的 console.log", () => {
  assert.deepEqual(lintText("if (value == null) { value = 0; }\n"), []);
  assert.deepEqual(lintText("console.log('ok');\n", { allowConsoleLog: true }), []);
});

test("lintText 把密钥当错误报出", () => {
  const issues = lintText('const key = "sk-abcdefghijklmnopqrstuvwxyz";\n');
  assert.equal(issues[0].rule, "no-secret");
});

test("countCodeLines 按行计数", () => {
  assert.equal(countCodeLines("a\nb\nc"), 3);
});

test("scanInnerHtml 抓住未转义的用户文本字段", () => {
  const hits = scanInnerHtml("box.innerHTML = `<b>${t.title}</b>`;\n");
  assert.equal(hits.length, 1);
  assert.equal(hits[0].rule, "esc-html");
  assert.equal(hits[0].line, 1);
});

test("scanInnerHtml 放行 esc()、常量表与中间变量", () => {
  assert.deepEqual(scanInnerHtml("el.innerHTML = `<span>${esc(t.title)}</span>`;\n"), []);
  assert.deepEqual(scanInnerHtml("el.innerHTML = `<em>${CONF_MAP[k].label}</em>`;\n"), []);
  assert.deepEqual(scanInnerHtml("const sub = `${t.title}`;\nel.innerHTML = `${esc(sub)}`;\n"), []);
});

test("scanInnerHtml 不把类名与字符串取值当字段", () => {
  assert.deepEqual(scanInnerHtml("el.innerHTML = `<i class=\"${cls}\"></i>`;\n"), []);
  assert.deepEqual(scanInnerHtml('el.innerHTML = `<b>${dir === "desc" ? "↓" : "↑"}</b>`;\n'), []);
  assert.deepEqual(scanInnerHtml("el.innerHTML = `<span>${body}</span>`;\n"), []);
});

test("scanInnerHtml 逐行定位，多行模板也能报", () => {
  const code = "list.innerHTML = state.items.map((t) => {\n  return `<li>${t.name}</li>`;\n});\n";
  const hits = scanInnerHtml(code);
  assert.equal(hits.length, 1);
  assert.equal(hits[0].line, 2);
});

test("lintText 把未转义插值当错误报出", () => {
  const issues = lintText("el.innerHTML = `<b>${task.title}</b>`;\n");
  assert.equal(issues[0].rule, "esc-html");
});

test("scanPureApi 抓到宿主 API，放过注释与同名字符串", () => {
  assert.deepEqual(scanPureApi('const el = document.querySelector("#x");\n').map((h) => h.token), ["document"]);
  assert.deepEqual(scanPureApi("localStorage.setItem('k', 'v');\n").map((h) => h.token), ["localStorage"]);
  assert.deepEqual(scanPureApi("fetch('/x').then(() => 1);\n").map((h) => h.token), []);
  assert.deepEqual(scanPureApi("// document.getElementById 只是注释\n"), []);
  assert.deepEqual(scanPureApi('const s = "word/document.xml";\n'), []);
  assert.deepEqual(scanPureApi("export function movingAverage(a, window) { return window; }\n"), []);
});

test("scanPureApi 逐行定位", () => {
  const code = "const a = 1;\nconst b = 2;\nwindow.alert(a + b);\n";
  assert.deepEqual(scanPureApi(code), [{ line: 3, token: "window" }]);
});

test("scanImports 抓 import 与 export … from，跳过注释", () => {
  assert.deepEqual(scanImports('import { a } from "./a.js";\n').map((h) => h.spec), ["./a.js"]);
  assert.deepEqual(scanImports('export { b } from "../b.js";\n').map((h) => h.spec), ["../b.js"]);
  assert.deepEqual(scanImports('import "./side.js";\n').map((h) => h.spec), ["./side.js"]);
  assert.deepEqual(scanImports("// import { c } from \"../app.js\";\n"), []);
  assert.deepEqual(scanImports('const s = "import x from y";\n'), []);
});
