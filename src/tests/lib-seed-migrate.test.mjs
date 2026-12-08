/* ============================================================
 * lib-seed-migrate：演示数据版本迁移判定
 * 覆盖 src/tests 里的「数据会不会被误删」这条底线：
 * 只在确认是原样旧演示数据时返回 true。
 * ============================================================ */
import test from "node:test";
import assert from "node:assert/strict";
import {
  needsDemoReseed, isPristineDemo, demoDayOf, dayLocal, demoShiftPlan, rebaseDemoDates, inferDemoDay,
  LEGACY_DEMO_TITLES, LEGACY_DEMO_PROJECTS, CURRENT_DEMO_TITLES, CURRENT_DEMO_PROJECTS,
} from "../../js/lib/seed-migrate.js";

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
/* ---------- 滚动排期：按天顺延 ---------- */

const DAY = 86400000;
const TODAY = "2026-12-10";

function curState(overrides = {}) {
  const day = Date.UTC(2026, 11, 7);
  const tasks = CURRENT_DEMO_TITLES.map((title, i) => ({
    id: "t" + i,
    title,
    due: "2026-12-20",
    createdAt: day - i * DAY,
    completedAt: i < 3 ? day : null,
    comments: i === 0 ? [{ at: day, author: "琳琳", text: "种子的评论" }] : [],
    activity: [{ at: day - DAY, author: "系统", text: "任务创建（演示数据）" }],
  }));
  return {
    meta: { seq: 0, seed: SEED, demoDay: "2026-12-07", demoComments: 1 },
    projects: CURRENT_DEMO_PROJECTS.map((name, i) => ({ id: "p" + i, name })),
    tasks,
    ...overrides,
  };
}

test("demoDayOf：非法输入返回空串", () => {
  assert.equal(demoDayOf(0), "");
  assert.equal(demoDayOf(NaN), "");
  assert.equal(demoDayOf("x"), "");
  assert.equal(demoDayOf(Date.UTC(2026, 11, 10)), "2026-12-10");
});

test("isPristineDemo：当前版原样数据为真，用户痕迹为假", () => {
  assert.equal(isPristineDemo(curState()), true);
  const withComment = curState();
  withComment.tasks[5].comments.push({ at: 1, author: "小明", text: "我写的" });
  assert.equal(isPristineDemo(withComment), false);
  const added = curState();
  added.tasks.push({ id: "tx", title: "我自己加的卡", comments: [] });
  assert.equal(isPristineDemo(added), false);
  const renamed = curState();
  renamed.projects[0].name = "我的项目";
  assert.equal(isPristineDemo(renamed), false);
});

test("needsDemoReseed：同版本不重建，版本不同才重建", () => {
  assert.equal(needsDemoReseed(curState(), SEED), false);
  assert.equal(needsDemoReseed(curState(), "2026-12-09.9"), true);
});

test("demoShiftPlan：老数据按 demoDay 算差额，同一天与过去都不动", () => {
  const s = curState();
  assert.deepEqual(demoShiftPlan(s, "2026-12-10"), { born: "2026-12-07", target: 3, shifted: 0, delta: 3 });
  assert.equal(demoShiftPlan(s, "2026-12-07").delta, 0);
  assert.equal(demoShiftPlan(s, "2026-12-01").delta, 0);
});

test("demoShiftPlan：没有 demoDay 时按最晚完成时间推断", () => {
  const s = curState();
  delete s.meta.demoDay;
  // 最晚完成时间是 2026-12-07，距 12-10 三天
  assert.equal(inferDemoDay(s), "2026-12-07");
  assert.deepEqual(demoShiftPlan(s, "2026-12-10"), { born: "2026-12-07", target: 3, shifted: 0, delta: 3 });
});

test("demoShiftPlan：用户动过的数据不参与顺延", () => {
  const s = curState();
  s.tasks[2].title = "改过的标题";
  assert.deepEqual(demoShiftPlan(s, "2026-12-10"), { born: "", target: 0, shifted: 0, delta: 0 });
});

test("demoShiftPlan：锚在建立日只补差额，重复调用不再叠加", () => {
  const s = curState();
  delete s.meta.demoDay;
  s.meta.demoBorn = "2026-12-01";
  // 建立日到今天 9 天，已经补过 4 天：这次只该补 5 天，而不是把 9 天再补一遍
  s.meta.demoShifted = 4;
  assert.deepEqual(demoShiftPlan(s, "2026-12-10"), { born: "2026-12-01", target: 9, shifted: 4, delta: 5 });
  // 补完把游标推到 target，同一天再进来差额为 0
  s.meta.demoShifted = 9;
  assert.equal(demoShiftPlan(s, "2026-12-10").delta, 0);
});

test("demoShiftPlan：今天早于建立日、或游标跑在前面时不往回平移", () => {
  const s = curState();
  delete s.meta.demoDay;
  s.meta.demoBorn = "2026-12-10";
  assert.equal(demoShiftPlan(s, "2026-12-01").delta, 0);
  s.meta.demoShifted = 12;
  assert.equal(demoShiftPlan(s, "2026-12-10").delta, 0);
});

test("dayLocal：按本地时区出日期串，深夜不跟 UTC 跑到前一天", () => {
  assert.equal(dayLocal(new Date(2026, 11, 10, 23, 30, 0).getTime()), "2026-12-10");
  assert.equal(dayLocal(new Date(2026, 11, 10, 0, 5, 0).getTime()), "2026-12-10");
  assert.equal(dayLocal(0), "");
  assert.equal(dayLocal(NaN), "");
});

test("rebaseDemoDates：到期、创建、评论、动态一起平移", () => {
  const s = curState();
  const [a] = rebaseDemoDates([s.tasks[0]], 3);
  assert.equal(a.due, "2026-12-23");
  assert.equal(a.createdAt, s.tasks[0].createdAt + 3 * DAY);
  assert.equal(a.comments[0].at, s.tasks[0].comments[0].at + 3 * DAY);
  assert.equal(a.activity[0].at, s.tasks[0].activity[0].at + 3 * DAY);
});

test("rebaseDemoDates：完成时间不会被推到未来", () => {
  const now = Date.UTC(2026, 11, 10, 6);
  const s = curState();
  const shifted = rebaseDemoDates([s.tasks[0]], 10, now);
  assert.equal(shifted[0].completedAt, now);
});

test("rebaseDemoDates：days 为 0 或非数组时原样返回", () => {
  const s = curState();
  assert.equal(rebaseDemoDates(s.tasks, 0), s.tasks);
  assert.equal(rebaseDemoDates(null, 3), null);
});
