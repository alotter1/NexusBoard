import test from "node:test";
import assert from "node:assert/strict";
import { topoSort, findCycleNodes, criticalPath, earliestSchedule, descendants } from "../../js/lib/dag.js";
import { renderMarkdown, stripMarkdown, safeUrl } from "../../js/lib/markdown.js";
import { migrateSnapshot, CURRENT_VERSION } from "../../js/lib/schema.js";
import { createHistory } from "../../js/lib/history.js";

const graph = [
  { id: "a", estimate: 3, blockedBy: [] },
  { id: "b", estimate: 2, blockedBy: ["a"] },
  { id: "c", estimate: 5, blockedBy: ["b"] },
  { id: "d", estimate: 1, blockedBy: ["a"] },
];

test("dag：拓扑排序把前置任务排在前面", () => {
  const { order, cycle } = topoSort(graph);
  assert.equal(cycle.length, 0);
  assert.ok(order.indexOf("a") < order.indexOf("b"));
  assert.ok(order.indexOf("b") < order.indexOf("c"));
});

test("dag：环被识别而不是死循环", () => {
  const cyclic = [
    { id: "x", estimate: 1, blockedBy: ["y"] },
    { id: "y", estimate: 1, blockedBy: ["x"] },
    { id: "z", estimate: 2, blockedBy: [] },
  ];
  const { order, cycle } = topoSort(cyclic);
  assert.deepEqual(order, ["z"]);
  assert.deepEqual(cycle.sort(), ["x", "y"]);
  assert.deepEqual(findCycleNodes(cyclic).sort(), ["x", "y"]);
});

test("dag：关键路径取最长工时链", () => {
  const { ids, total } = criticalPath(graph);
  assert.deepEqual(ids, ["a", "b", "c"]);
  assert.equal(total, 10);
});

test("dag：忽略悬空依赖，不把图打断", () => {
  const list = [{ id: "a", estimate: 1, blockedBy: ["gone"] }, { id: "b", estimate: 2, blockedBy: ["a"] }];
  const { order } = topoSort(list);
  assert.deepEqual(order, ["a", "b"]);
});

test("dag：后代查询", () => {
  assert.deepEqual(descendants(graph, "a").sort(), ["b", "c", "d"]);
});

test("dag：最早开工时间按前置累加", () => {
  const plan = earliestSchedule(graph);
  assert.equal(plan.get("a").start, 0);
  assert.equal(plan.get("b").start, 3);
  assert.equal(plan.get("c").start, 5);
  assert.equal(plan.get("d").start, 3);
});

test("markdown：HTML 被转义，脚本不会执行", () => {
  const html = renderMarkdown(`<script>alert(1)</script>`);
  assert.ok(!html.includes("<script>"));
  assert.ok(html.includes("&lt;script&gt;"));
});

test("markdown：强调、行内代码与列表", () => {
  const html = renderMarkdown("**加粗** 和 `code` 与 *斜体*\n\n- 一\n- 二");
  assert.ok(html.includes("<strong>加粗</strong>"));
  assert.ok(html.includes("<code>code</code>"));
  assert.ok(html.includes("<em>斜体</em>"));
  assert.ok(html.includes("<ul><li>一</li><li>二</li></ul>"));
});

test("markdown：标题、引用、代码块与分割线", () => {
  const html = renderMarkdown("## 标题\n\n> 引用\n\n```js\nconst a = 1;\n```\n\n---");
  assert.ok(html.includes("<h2>标题</h2>"));
  assert.ok(html.includes("<blockquote>引用</blockquote>"));
  assert.ok(html.includes("<pre><code class=\"language-js\">"));
  assert.ok(html.includes("<hr>"));
});

test("markdown：链接只允许 http/https，javascript: 退化为文本", () => {
  assert.equal(safeUrl("javascript:alert(1)"), "");
  assert.equal(safeUrl("data:text/html,x"), "");
  assert.equal(safeUrl("https://example.com"), "https://example.com");
  const bad = renderMarkdown("[点我](javascript:alert(1))");
  assert.ok(!bad.includes("href"));
  const good = renderMarkdown("[文档](https://example.com/a?b=1)");
  assert.ok(good.includes('rel="noopener noreferrer"'));
});

test("markdown：stripMarkdown 给纯文本场景", () => {
  assert.equal(stripMarkdown("**加粗** 和 [链接](https://a.b)"), "加粗 和 链接");
});

test("schema：v1 快照迁移到当前版本并补齐集合", () => {
  const { data, applied } = migrateSnapshot({ projects: [], tasks: [{ id: "t", title: "x" }] });
  assert.equal(data.version, CURRENT_VERSION);
  assert.equal(applied.length, CURRENT_VERSION - 1, "每个版本应有一步迁移");
  assert.deepEqual(data.rules, []);
  assert.deepEqual(data.notifications, []);
  assert.deepEqual(data.imports, [], "v5 应补上导入历史集合");
  assert.deepEqual(data.tasks[0].fields, {});
  assert.equal(data.tasks[0].archived, false);
});

test("schema：迁移幂等，重复执行不再产生步骤", () => {
  const first = migrateSnapshot({ projects: [], tasks: [] });
  const second = migrateSnapshot(first.data);
  assert.equal(second.applied.length, 0);
  assert.equal(second.data.version, CURRENT_VERSION);
});

test("schema：非法输入返回 null", () => {
  assert.equal(migrateSnapshot(null).data, null);
  assert.equal(migrateSnapshot("x").data, null);
});

test("history：撤销与重做成对", () => {
  const history = createHistory({ limit: 3 });
  history.record("新建 A", JSON.stringify({ tasks: [] }));
  assert.equal(history.canUndo(), true);
  const undo = history.undo(JSON.stringify({ tasks: ["A"] }));
  assert.equal(undo.label, "新建 A");
  assert.deepEqual(JSON.parse(undo.json), { tasks: [] });
  assert.equal(history.canRedo(), true);
  const redo = history.redo(JSON.stringify({ tasks: [] }));
  assert.deepEqual(JSON.parse(redo.json), { tasks: ["A"] });
});

test("history：超过上限丢弃最早记录", () => {
  const history = createHistory({ limit: 2 });
  history.record("1", "{}");
  history.record("2", "{}");
  history.record("3", "{}");
  assert.equal(history.depth().undo, 2);
  assert.equal(history.undoLabel(), "3");
});
