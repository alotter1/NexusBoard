import test from "node:test";
import assert from "node:assert/strict";
import {
  diffSnapshots,
  countDiff,
  summarizeDiff,
  previewDiff,
  isDestructive,
} from "../../js/lib/diff-snapshot.js";

const task = (id, title, extra = {}) => ({ id, title, ...extra });

test("diffSnapshots：识别远端新增", () => {
  const d = diffSnapshots({ tasks: [] }, { tasks: [task("a", "新任务")] });
  assert.equal(d.added.length, 1);
  assert.equal(d.added[0].group, "tasks");
  assert.equal(d.removed.length, 0);
});

test("diffSnapshots：识别本地被删除", () => {
  const d = diffSnapshots({ tasks: [task("a", "旧任务")] }, { tasks: [] });
  assert.equal(d.removed.length, 1);
  assert.equal(d.removed[0].before.title, "旧任务");
});

test("diffSnapshots：字段变化算修改", () => {
  const d = diffSnapshots(
    { tasks: [task("a", "标题", { priority: "low" })] },
    { tasks: [task("a", "标题", { priority: "high" })] }
  );
  assert.equal(d.modified.length, 1);
  assert.equal(d.modified[0].after.priority, "high");
});

test("diffSnapshots：嵌套对象键顺序不同不算修改", () => {
  const d = diffSnapshots(
    { tasks: [task("a", "标题", { meta: { x: 1, y: 2 } })] },
    { tasks: [task("a", "标题", { meta: { y: 2, x: 1 } })] }
  );
  assert.equal(countDiff(d).total, 0);
});

test("diffSnapshots：只比较约定分组", () => {
  const d = diffSnapshots({ unknown: [task("x", "忽略")] }, { unknown: [task("x", "忽略")] });
  assert.equal(countDiff(d).total, 0);
});

test("diffSnapshots：无 id 的条目被忽略", () => {
  const d = diffSnapshots({ tasks: [{ title: "无 id" }] }, { tasks: [] });
  assert.equal(countDiff(d).total, 0);
});

test("diffSnapshots：覆盖 savedViews", () => {
  const d = diffSnapshots({ savedViews: [] }, { savedViews: [{ id: "v1", name: "我的视图" }] });
  assert.equal(d.added[0].group, "savedViews");
});

test("diffSnapshots：一次比较多个分组", () => {
  const d = diffSnapshots(
    { projects: [{ id: "p1", name: "旧项目" }], columns: [{ id: "c1", name: "待办" }] },
    { projects: [{ id: "p1", name: "新项目" }], columns: [] }
  );
  assert.equal(d.modified.length, 1);
  assert.equal(d.removed.length, 1);
});

test("diffSnapshots：不修改传入对象", () => {
  const local = { tasks: [task("a", "原值")] };
  const remote = { tasks: [task("a", "新值")] };
  diffSnapshots(local, remote);
  assert.equal(local.tasks[0].title, "原值");
  assert.equal(remote.tasks[0].title, "新值");
});

test("countDiff：合计四类数量", () => {
  const d = diffSnapshots(
    { tasks: [task("a", "旧"), task("b", "留")] },
    { tasks: [task("a", "新"), task("c", "新增")] }
  );
  assert.deepEqual(countDiff(d), { added: 1, removed: 1, modified: 1, total: 3 });
});

test("summarizeDiff：一致时提示不会改变内容", () => {
  assert.match(summarizeDiff(diffSnapshots({}, {})), /不会改变/);
});

test("summarizeDiff：给出新增删除修改计数", () => {
  const d = diffSnapshots(
    { tasks: [task("a", "旧"), task("b", "删")] },
    { tasks: [task("a", "新"), task("c", "增")] }
  );
  assert.equal(summarizeDiff(d), "载入远端将新增 1 项、删除 1 项、修改 1 项");
});

test("previewDiff：按新增删除修改顺序输出", () => {
  const d = diffSnapshots(
    { tasks: [task("b", "将删除")] },
    { tasks: [task("a", "将新增")] }
  );
  const rows = previewDiff(d);
  assert.equal(rows[0], "新增任务：将新增");
  assert.equal(rows[1], "删除任务：将删除");
});

test("previewDiff：limit 截断", () => {
  const remote = { tasks: Array.from({ length: 20 }, (_, i) => task(String(i), `任务${i}`)) };
  assert.equal(previewDiff(diffSnapshots({}, remote), 3).length, 3);
});

test("isDestructive：仅新增不算破坏，删除或修改算", () => {
  const added = diffSnapshots({}, { tasks: [task("a", "新")] });
  const modified = diffSnapshots({ tasks: [task("a", "旧")] }, { tasks: [task("a", "新")] });
  assert.equal(isDestructive(added), false);
  assert.equal(isDestructive(modified), true);
});
