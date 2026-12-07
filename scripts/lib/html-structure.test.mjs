import test from "node:test";
import assert from "node:assert/strict";
import { checkHtml, checkTagBalance, findDeadAnchors, findDuplicateIds, blankOutNoise } from "./html-structure.mjs";

test("blankOutNoise 抹掉注释与脚本，保留换行不偏移", () => {
  const html = "a<!-- <div> -->\nb<script>var x = \"<p>\";</script>\nc";
  const out = blankOutNoise(html);
  assert.equal(out.split("\n").length, html.split("\n").length);
  assert.equal(/<div>|<p>/.test(out), false);
});

test("配平：缺 </div> 被抓到，且指出缺的是哪一层", () => {
  const { problems } = checkTagBalance('<div class="callout">\n<p>x</p>\n</section>');
  assert.ok(problems.length >= 1);
  assert.ok(problems.some((p) => p.message.includes("<div>")));
});

test("配平：p / li 按规范可省略闭合，不误报", () => {
  assert.deepEqual(checkTagBalance("<div><p>一句话</div>").problems, []);
  assert.deepEqual(checkTagBalance("<ul><li>a<li>b</ul>").problems, []);
  assert.deepEqual(checkTagBalance("<table><tr><td>1<td>2</table>").problems, []);
});

test("配平：自闭合与 void 标签不压栈", () => {
  assert.deepEqual(checkTagBalance('<br><img src="x"><hr/><input>').problems, []);
});

test("配平：多余闭合单独报一条", () => {
  const { problems } = checkTagBalance("</div>");
  assert.equal(problems.length, 1);
  assert.match(problems[0].message, /多余/);
});

test("配平：未闭合的标签在末尾兜底报出，行号是开标签那一行", () => {
  const { problems } = checkTagBalance("<div>\n<span>\n");
  const div = problems.find((p) => p.message.includes("<div>"));
  assert.equal(div.line, 1);
});

test("重复 id 会被指出，且报第二次出现的行号", () => {
  const dups = findDuplicateIds('<i id="a"></i>\n<b id="a"></b>');
  assert.equal(dups.length, 1);
  assert.equal(dups[0].id, "a");
  assert.equal(dups[0].line, 2);
});

test("空 id 不算重复", () => {
  assert.deepEqual(findDuplicateIds('<i id=""></i><b id=""></b>'), []);
});

test("死锚点：目录指向不存在的 id", () => {
  const dead = findDeadAnchors('<a href="#here">x</a><h1 id="here"></h1><a href="#gone">y</a>');
  assert.equal(dead.length, 1);
  assert.equal(dead[0].anchor, "gone");
});

test("checkHtml 汇总三类问题并给出统计", () => {
  const r = checkHtml('<div>\n<p id="a">x</p>\n</div>\n<a href="#nope">y</a>\n<i id="a"></i>');
  assert.equal(r.problems.length, 0);
  assert.equal(r.duplicates.length, 1);
  assert.equal(r.deadAnchors.length, 1);
  assert.ok(r.stats.tags >= 5);
});
