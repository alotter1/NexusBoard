/**
 * 仪表盘下钻的单元测试
 *
 * 覆盖：坐标换算、扇形/矩形/竖带命中、命中优先级、各类图表 → 任务集合的翻译、
 * 分组占比与概要数字、空数据兜底。
 * 这一层是纯函数：之前「点扇形没反应」「点热力格跳到别的列」这类问题，
 * 都能在这里用坐标直接复现，不必开浏览器截图。
 */
import test from "node:test";
import assert from "node:assert/strict";

import {
  DAY, TAU, normalizeAngle, toCanvasPoint,
  hitSector, hitRect, hitBand, hitChart, legendHitRects, resolveDrill,
} from "../../js/lib/drilldown.js";

const NOW = Date.UTC(2026, 5, 15, 12);
const dayStartOf = (ts) => {
  const d = new Date(ts);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
};
const TODAY = dayStartOf(NOW);

const COLUMNS = [
  { id: "c1", name: "待办" },
  { id: "c2", name: "开发中" },
  { id: "c3", name: "已完成" },
];

const TASKS = [
  { id: "t1", code: "NB-1", columnId: "c1", title: "写方案", priority: "high", assignee: "阿花", due: "2026-06-10", estimate: 4, createdAt: NOW - 5 * DAY, completedAt: null },
  { id: "t2", code: "NB-2", columnId: "c2", title: "改布局", priority: "low", assignee: "小明", due: "2026-06-30", estimate: 2, createdAt: NOW - 3 * DAY, completedAt: null },
  { id: "t3", code: "NB-3", columnId: "c3", title: "上线", priority: "medium", assignee: "阿花", due: "", estimate: 6, createdAt: TODAY + 1000, completedAt: TODAY + 3600000 },
  { id: "t4", code: "NB-4", columnId: "c3", title: "复盘", priority: "low", assignee: "", due: "", estimate: 1, createdAt: NOW - 9 * DAY, completedAt: NOW - 6 * DAY },
];

/* ---------- 坐标换算 ---------- */

test("toCanvasPoint：CSS 显示尺寸与位图不一致时按比例换算", () => {
  // 位图 420×260，被 CSS 缩到 210×130（正好一半）
  const p = toCanvasPoint({ left: 100, top: 50, width: 210, height: 130 }, { width: 420, height: 260 }, 205, 115);
  assert.equal(p.x, 210);
  assert.equal(p.y, 130);
});

test("toCanvasPoint：位图与显示尺寸相同就是平移", () => {
  const p = toCanvasPoint({ left: 20, top: 10, width: 100, height: 80 }, { width: 100, height: 80 }, 50, 40);
  assert.deepEqual(p, { x: 30, y: 30 });
});

test("toCanvasPoint：尺寸缺失时退化为原始差值，不产生 NaN", () => {
  const p = toCanvasPoint({ left: 5, top: 5 }, null, 25, 45);
  assert.equal(p.x, 20);
  assert.equal(p.y, 40);
});

/* ---------- 命中判定 ---------- */

test("hitSector：环带内、角度内才算中", () => {
  const region = { type: "sector", cx: 100, cy: 100, r0: 60, r1: 90, a0: -Math.PI / 2, a1: 0 };
  assert.equal(hitSector(region, 100, 30), true);   // 12 点方向
  assert.equal(hitSector(region, 160, 100), true);  // 3 点方向：正是扇区边界
  assert.equal(hitSector(region, 160, 160), false); // 右下 45°：超出扇区
  assert.equal(hitSector(region, 100, 100), false); // 圆心：环带内径之外
  assert.equal(hitSector(region, 100, 160), false); // 正下方：角度不在扇区
});

test("hitSector：跨 0 点（12 点起逆时针）的扇区也能命中", () => {
  // 从 -90° 逆时针扫到 -180°（即左上四分之一的右侧）
  const region = { type: "sector", cx: 0, cy: 0, r0: 10, r1: 40, a0: -Math.PI, a1: -Math.PI / 2 };
  assert.equal(hitSector(region, -30, -30), true);
  assert.equal(hitSector(region, 30, -30), false);
});

test("hitSector：内径边界留 2px 容差，避免环带内侧点不中", () => {
  const region = { type: "sector", cx: 0, cy: 0, r0: 60, r1: 90, a0: -Math.PI / 2, a1: Math.PI / 2 };
  assert.equal(hitSector(region, 0, -58), true);
  assert.equal(hitSector(region, 0, -52), false);
});

test("hitRect：格子里命中，格子外不命中", () => {
  const cell = { type: "rect", x: 10, y: 20, w: 40, h: 30 };
  assert.equal(hitRect(cell, 10, 20), true);
  assert.equal(hitRect(cell, 50, 50), true);
  assert.equal(hitRect(cell, 51, 50), false);
  assert.equal(hitRect(cell, 30, 19), false);
});

test("hitBand：竖带按横向距离判断，纵向不做限制", () => {
  const band = { type: "band", cx: 100, half: 20 };
  assert.equal(hitBand(band, 120), true);
  assert.equal(hitBand(band, 121), false);
  assert.equal(hitBand({ type: "band", cx: 100 }, 90), true); // 默认 24
});

test("hitChart：先画到的先匹配，热力格盖住后面的竖带", () => {
  const regions = [
    { type: "rect", x: 0, y: 0, w: 10, h: 10, index: 0 },
    { type: "band", cx: 200, half: 20, index: 1 },
  ];
  assert.equal(hitChart(regions, 5, 5).index, 0);
  assert.equal(hitChart(regions, 200, 80).index, 1);
  assert.equal(hitChart(regions, 100, 80), null);
  assert.equal(hitChart(null, 1, 1), null);
});

test("normalizeAngle：负角折回 [0, 2π)", () => {
  assert.equal(normalizeAngle(-Math.PI / 2), TAU - Math.PI / 2);
  assert.equal(normalizeAngle(0), 0);
  assert.equal(Math.round(normalizeAngle(TAU * 2)), 0);
});

/* ---------- 命中 → 明细 ---------- */

const ctx = { tasks: TASKS, columns: COLUMNS, now: NOW };

test("状态扇区：只取该列任务，标题带列名", () => {
  const r = resolveDrill({ chart: "status", columnId: "c3" }, ctx);
  assert.equal(r.tasks.length, 2);
  assert.ok(r.title.includes("已完成"));
  assert.deepEqual(r.tasks.map((t) => t.id).sort(), ["t3", "t4"]);
});

test("状态扇区：列被删了也不崩，标题退回未分组", () => {
  const r = resolveDrill({ chart: "status", columnId: "gone" }, ctx);
  assert.equal(r.tasks.length, 0);
  assert.ok(r.title.includes("未分组"));
});

test("统计卡 · 逾期：按截止日与完成状态判定", () => {
  const r = resolveDrill({ chart: "stat", key: "overdue" }, ctx);
  assert.deepEqual(r.tasks.map((t) => t.id), ["t1"]);
  const active = resolveDrill({ chart: "stat", key: "active" }, ctx);
  assert.deepEqual(active.tasks.map((t) => t.id), ["t1", "t2"]);
  const done = resolveDrill({ chart: "stat", key: "done" }, ctx);
  assert.deepEqual(done.tasks.map((t) => t.id), ["t3", "t4"]);
  assert.equal(resolveDrill({ chart: "stat", key: "total" }, ctx).tasks.length, 4);
});

test("已完成清单按完成时间倒序：最近做完的排最前", () => {
  const r = resolveDrill({ chart: "stat", key: "done" }, ctx);
  assert.deepEqual(r.tasks.map((t) => t.id), ["t3", "t4"]);
});

test("优先级：同一优先级内按截止日排序，无截止日的靠后", () => {
  const r = resolveDrill({ chart: "priority", priority: "low" }, ctx);
  assert.deepEqual(r.tasks.map((t) => t.id), ["t2", "t4"]);
  assert.ok(r.title.includes("低"));
});

test("成员：空名字等价于未指派", () => {
  assert.deepEqual(resolveDrill({ chart: "assignee", name: "阿花" }, ctx).tasks.map((t) => t.id), ["t1", "t3"]);
  assert.deepEqual(resolveDrill({ chart: "assignee", name: "" }, ctx).tasks.map((t) => t.id), ["t4"]);
});

test("完成率：内圈 done / open 互补，加起来等于总数", () => {
  const done = resolveDrill({ chart: "completion", part: "done" }, ctx);
  const open = resolveDrill({ chart: "completion", part: "open" }, ctx);
  assert.equal(done.tasks.length + open.tasks.length, TASKS.length);
  assert.deepEqual(open.tasks.map((t) => t.id), ["t1", "t2"]);
});

test("趋势：按自然日窗口筛，前一天的不算进来", () => {
  const r = resolveDrill({ chart: "trend", dayStart: TODAY }, ctx);
  assert.deepEqual(r.tasks.map((t) => t.id), ["t3"]);
  assert.ok(r.title.includes("6/15"));
});

test("流动：新建与完成两条线各自筛", () => {
  const start = dayStartOf(NOW - 3 * DAY);
  const created = resolveDrill({ chart: "flow", dayStart: start, series: "created" }, ctx);
  assert.deepEqual(created.tasks.map((t) => t.id), ["t2"]);
  const completed = resolveDrill({ chart: "flow", dayStart: start, series: "completed" }, ctx);
  assert.equal(completed.tasks.length, 0);
});

test("热力格：优先级 + 阶段同时满足才算中", () => {
  const r = resolveDrill({ chart: "heatmap", priority: "high", columnId: "c1" }, ctx);
  assert.deepEqual(r.tasks.map((t) => t.id), ["t1"]);
  assert.ok(r.title.includes("高"));
  assert.ok(r.title.includes("待办"));
});

test("燃尽：按「当天结束仍未完成」还原剩余量", () => {
  const r = resolveDrill({ chart: "burndown", dayEnd: TODAY + DAY }, ctx);
  // t3 在当天 01:00 完成，过了当天就该从剩余量里扣掉；t1/t2 仍未完成
  assert.deepEqual(r.tasks.map((t) => t.id), ["t1", "t2"]);
});

test("周期分桶：四档互斥且覆盖全部已完成任务", () => {
  const buckets = ["same", "1-2", "3-5", "gt5"];
  const ids = new Set();
  for (const bucket of buckets) {
    for (const t of resolveDrill({ chart: "cycle", bucket }, ctx).tasks) ids.add(t.id);
  }
  assert.deepEqual([...ids].sort(), ["t3", "t4"]);
  // t3 当天完成 → same；t4 用了 3 天 → 3-5
  assert.deepEqual(resolveDrill({ chart: "cycle", bucket: "same" }, ctx).tasks.map((t) => t.id), ["t3"]);
  assert.deepEqual(resolveDrill({ chart: "cycle", bucket: "3-5" }, ctx).tasks.map((t) => t.id), ["t4"]);
});

test("分组占比：分母是本次命中数，合计为 1", () => {
  const r = resolveDrill({ chart: "stat", key: "done" }, ctx);
  const sum = r.breakdown.reduce((s, b) => s + b.share, 0);
  assert.ok(Math.abs(sum - 1) < 1e-9);
  assert.equal(r.breakdown.length, 1);
  assert.equal(r.breakdown[0].label, "已完成");
});

test("空结果：保留「点的是哪一项」的标题，而不是一句没有数据", () => {
  const r = resolveDrill({ chart: "priority", priority: "urgent" }, ctx);
  assert.equal(r.tasks.length, 0);
  assert.equal(r.empty, true);
  assert.ok(r.title.includes("紧急"));
  assert.ok(r.subtitle.includes("当前没有任务"));
});

test("未知图表：不抛异常，退回空结果", () => {
  assert.equal(resolveDrill({ chart: "nope" }, ctx).tasks.length, 0);
  assert.equal(resolveDrill(null, ctx).tasks.length, 0);
});

test("key 稳定：同一次点击重复触发不会换 key（避免面板反复重播）", () => {
  const a = resolveDrill({ chart: "status", columnId: "c1" }, ctx).key;
  const b = resolveDrill({ chart: "status", columnId: "c1" }, ctx).key;
  const c = resolveDrill({ chart: "status", columnId: "c2" }, ctx).key;
  assert.equal(a, b);
  assert.notEqual(a, c);
});

test("图例命中带：相邻行首尾相接，点在中线缝隙里也能命中", () => {
  // 复现 TC-E66：位图 420×260，三行图例，legendStart = 130 - 27 = 103
  const regions = legendHitRects(
    [0, 1, 2].map((row) => ({ row, hit: { chart: "status", columnId: `c${row}` } })),
    { x: 290, top: 103 - 9, width: 130 }
  );
  assert.equal(regions.length, 3);
  for (let i = 1; i < regions.length; i += 1) {
    assert.ok(regions[i - 1].y + regions[i - 1].h >= regions[i].y, `第 ${i} 行前留了缝`);
  }
  // 早先 h=17 / 行距 18 时，129.34 正好卡在 [112,129] 与 [130,147] 之间
  const hit = hitChart(regions, 350, 129.34);
  assert.ok(hit, "y=129.34 落在两行之间，应命中某一行");
  assert.equal(hit.hit.columnId, "c1");
  // 整条图例带逐像素扫，任何一点都不该是死区
  for (let y = regions[0].y; y <= regions[2].y + regions[2].h; y += 1) {
    assert.ok(hitChart(regions, 350, y), `y=${y} 是死区`);
  }
  // 横向铺到画布右边缘，文字右侧留白同样可点
  assert.equal(hitChart(regions, 419, 110).hit.columnId, "c0");
});

test("图例命中带：row 跳号时按真实行号排布（跳过没有 columnId 的列）", () => {
  const regions = legendHitRects(
    [{ row: 0, hit: { columnId: "a" } }, { row: 2, hit: { columnId: "c" } }],
    { x: 0, top: 94, width: 100 }
  );
  assert.equal(regions[1].y - regions[0].y, 36);
  assert.equal(hitChart(regions, 10, 135).hit.columnId, "c");
});

test("图例命中带：空数据不产生命中区", () => {
  assert.deepEqual(legendHitRects([], { x: 0, top: 0, width: 10 }), []);
  assert.deepEqual(legendHitRects(null, { x: 0, top: 0, width: 10 }), []);
});
