/* ============================================================
 * lib-seed-migrate：演示数据版本迁移判定
 * 覆盖 src/tests 里的「数据会不会被误删」这条底线：
 * 只在确认是原样旧演示数据时返回 true。
 * ============================================================ */
import test from "node:test";
import assert from "node:assert/strict";
import { needsDemoReseed, LEGACY_DEMO_TITLES, LEGACY_DEMO_PROJECTS } from "../../js/lib/seed-migrate.js";

const SEED = "2026-12-08.2";

function legacyState(overrides = {}) {
  return {
    meta: { seq: 0 },
    projects: LEGACY_DEMO_PROJECTS.map((name, i) => ({ id: "p" + i, name })),
    tasks: LEGACY_DEMO_TITLES.map((title, i) => ({
      id: "t" + i,
      title,
      comments: [],
      activity: [{ at: 1, author: "系统", text: "任务创建（演示数据）" }],
    })),
    ...overrides,
  };
}

test("空输入不触发重建", () => {
  assert.equal(needsDemoReseed(null, SEED), false);
  assert.equal(needsDemoReseed(undefined, SEED), false);
  assert.equal(needsDemoReseed({}, SEED), false);
  assert.equal(needsDemoReseed({ tasks: [] }, SEED), false);
});

test("原样旧演示数据在版本不同时触发重建", () => {
  assert.equal(needsDemoReseed(legacyState(), SEED), true);
});

test("版本已是最新则不重建", () => {
  const s = legacyState({ meta: { seq: 3, seed: SEED } });
  assert.equal(needsDemoReseed(s, SEED), false);
});

test("用户加过任务则不重建", () => {
  const s = legacyState();
  s.tasks.push({ id: "tx", title: "我自己加的卡", comments: [] });
  assert.equal(needsDemoReseed(s, SEED), false);
});

test("用户改过任务标题则不重建", () => {
  const s = legacyState();
  s.tasks[0].title = "改过的标题";
  assert.equal(needsDemoReseed(s, SEED), false);
});

test("用户写过评论则不重建", () => {
  const s = legacyState();
  s.tasks[2].comments.push({ at: 1, author: "小明", text: "这条要延后" });
  assert.equal(needsDemoReseed(s, SEED), false);
});

test("用户新建过项目则不重建", () => {
  const s = legacyState();
  s.projects.push({ id: "px", name: "我的项目" });
  assert.equal(needsDemoReseed(s, SEED), false);
});

test("只剩部分旧演示任务（例如删过几张卡）仍算原样数据", () => {
  const s = legacyState();
  s.tasks = s.tasks.slice(0, 9);
  assert.equal(needsDemoReseed(s, SEED), true);
});
