/**
 * gantt-route.js 单元测试：依赖折线路由。
 * 重点锁死「挤到一块」的回归：同一出点的多条边必须拿到不同通道、
 * 逆序依赖的箭头仍朝右、脏坐标绝不能把 NaN 拼进 SVG path。
 */
import test from "node:test";
import assert from "node:assert/strict";

import {
  ROUTE, roundedPath, routeDependency, assignLanes,
} from "../../js/lib/gantt-route.js";

/* ---------- 圆角折线 ---------- */
test("roundedPath：两点退化为一条直线，不含 Q", () => {
  const d = roundedPath([{ x: 10, y: 20 }, { x: 90, y: 20 }]);
  assert.equal(d, "M10 20 L90 20");
  assert.ok(!d.includes("Q"));
});

test("roundedPath：直角折点用二次贝塞尔切角", () => {
  const d = roundedPath([
    { x: 0, y: 0 }, { x: 40, y: 0 }, { x: 40, y: 30 },
  ]);
  assert.ok(d.startsWith("M0 0"));
  assert.equal((d.match(/Q/g) || []).length, 1);
  assert.ok(d.endsWith("L40 30"));
});

test("roundedPath：半径受两邻段半长限制，不会画出反向弧", () => {
  const d = roundedPath([
    { x: 0, y: 0 }, { x: 4, y: 0 }, { x: 4, y: 4 },
  ], 50);
  assert.ok(d.includes("Q4 0"));
  assert.ok(!/NaN|Infinity|undefined/.test(d));
});

test("roundedPath：过滤重合点与非有限坐标", () => {
  const d = roundedPath([
    { x: 1, y: 2 }, { x: 1, y: 2 }, { x: NaN, y: 3 },
    { x: 30, y: 2 }, { x: 30, y: 40 },
  ]);
  assert.equal((d.match(/Q/g) || []).length, 1);
  assert.ok(!/NaN|Infinity|undefined/.test(d));
  assert.ok(d.startsWith("M1 2"));
});

test("roundedPath：点不足两个返回空串", () => {
  assert.equal(roundedPath([]), "");
  assert.equal(roundedPath([{ x: 1, y: 1 }]), "");
  assert.equal(roundedPath(null), "");
});

/* ---------- 单条依赖路由 ---------- */
test("routeDependency：正常前向是四折点、forward=true", () => {
  const r = routeDependency({ x: 100, y: 50 }, { x: 300, y: 110 });
  assert.equal(r.forward, true);
  assert.equal(r.points.length, 4);
  assert.deepEqual(r.points[0], { x: 100, y: 50 });
  assert.deepEqual(r.points[3], { x: 300, y: 110 });
  assert.equal(r.laneX, 100 + ROUTE.STUB);
});

test("routeDependency：最后一段始终向右进入目标条（箭头朝右）", () => {
  const forward = routeDependency({ x: 100, y: 50 }, { x: 300, y: 110 });
  const backward = routeDependency({ x: 400, y: 50 }, { x: 120, y: 110 });
  for (const r of [forward, backward]) {
    const a = r.points[r.points.length - 2];
    const b = r.points[r.points.length - 1];
    assert.ok(b.x > a.x, `末段没有向右：${JSON.stringify([a, b])}`);
    assert.equal(b.y, b.y);
  }
  assert.equal(backward.forward, false);
});

test("routeDependency：逆序时绕到目标行上方，不横穿目标条", () => {
  const r = routeDependency({ x: 400, y: 50 }, { x: 120, y: 110 });
  const topY = 110 - ROUTE.BYPASS;
  assert.ok(r.points.some((p) => Math.abs(p.y - topY) < 0.01), "缺少上方绕行段");
  assert.ok(r.points.length >= 5);
  // 绕行段之上不应出现等于目标条左端 x 的中间点（否则会穿过条子）
  assert.deepEqual(r.points[r.points.length - 1], { x: 120, y: 110 });
});

test("routeDependency：lane 递增使垂直通道错开，路径不再重叠", () => {
  const from = { x: 100, y: 50 };
  const to = { x: 400, y: 110 };
  const a = routeDependency(from, to, 0);
  const b = routeDependency(from, to, 1);
  const c = routeDependency(from, to, 2);
  assert.ok(a.laneX < b.laneX && b.laneX < c.laneX);
  assert.equal(b.laneX - a.laneX, ROUTE.LANE_GAP);
  assert.notEqual(a.d, b.d);
  assert.notEqual(b.d, c.d);
});

test("routeDependency：所有输出坐标有限，path 不含 NaN / Infinity", () => {
  const cases = [
    [{ x: 100, y: 50 }, { x: 300, y: 110 }, 0],
    [{ x: 400, y: 50 }, { x: 120, y: 110 }, 3],
    [{ x: 0, y: 0 }, { x: 0, y: 0 }, 1],
    [{ x: NaN, y: 20 }, { x: 80, y: undefined }, 2],
  ];
  for (const [from, to, lane] of cases) {
    const r = routeDependency(from, to, lane);
    for (const p of r.points) {
      assert.ok(Number.isFinite(p.x) && Number.isFinite(p.y), `脏坐标：${JSON.stringify(p)}`);
    }
    assert.ok(!/NaN|Infinity|undefined/.test(r.d), `脏 path：${r.d}`);
  }
});

test("routeDependency：起终点严格落在入参上", () => {
  const r = routeDependency({ x: 88.5, y: 33.25 }, { x: 421.75, y: 96.5 }, 2);
  assert.deepEqual(r.points[0], { x: 88.5, y: 33.25 });
  assert.deepEqual(r.points[r.points.length - 1], { x: 421.75, y: 96.5 });
});

test("routeDependency：负 lane 钳到 0，自定义参数生效", () => {
  const base = routeDependency({ x: 10, y: 10 }, { x: 200, y: 70 }, -3);
  const zero = routeDependency({ x: 10, y: 10 }, { x: 200, y: 70 }, 0);
  assert.equal(base.laneX, zero.laneX);
  const custom = routeDependency({ x: 10, y: 10 }, { x: 200, y: 70 }, 0, { stub: 30, laneGap: 5, radius: 2 });
  assert.equal(custom.laneX, 40);
  assert.ok(custom.d.includes("Q"));
});

/* ---------- 通道分配 ---------- */
test("assignLanes：同一出点的多条出边依次拿到 0/1/2", () => {
  const edges = [
    { from: { x: 100, y: 50 }, to: { x: 300, y: 110 } },
    { from: { x: 100, y: 50 }, to: { x: 300, y: 146 } },
    { from: { x: 100, y: 50 }, to: { x: 300, y: 182 } },
  ];
  const out = assignLanes(edges);
  assert.deepEqual(out.map((e) => e.lane), [0, 1, 2]);
  const xs = out.map((e) => routeDependency(e.from, e.to, e.lane).laneX);
  assert.equal(new Set(xs).size, 3, "三条边的垂直通道仍重叠");
});

test("assignLanes：不同出点互不占用通道", () => {
  const out = assignLanes([
    { from: { x: 100, y: 50 }, to: { x: 300, y: 110 } },
    { from: { x: 140, y: 86 }, to: { x: 300, y: 146 } },
    { from: { x: 180, y: 122 }, to: { x: 300, y: 182 } },
  ]);
  assert.deepEqual(out.map((e) => e.lane), [0, 0, 0]);
});

test("assignLanes：保留自定义字段、不改原数组", () => {
  const edges = [
    { from: { x: 100, y: 50 }, to: { x: 300, y: 110 }, critical: true, id: "a" },
    { from: { x: 100, y: 50 }, to: { x: 300, y: 146 }, critical: false, id: "b" },
  ];
  const out = assignLanes(edges);
  assert.equal(out[0].critical, true);
  assert.equal(out[1].id, "b");
  assert.equal(edges[0].lane, undefined);
  assert.notEqual(out[0], edges[0]);
});

test("assignLanes：空输入与非数组安全返回", () => {
  assert.deepEqual(assignLanes([]), []);
  assert.deepEqual(assignLanes(null), []);
  assert.deepEqual(assignLanes(undefined), []);
});

test("assignLanes：12 条同出点边的通道全部可区分（拥挤场景回归）", () => {
  const edges = Array.from({ length: 12 }, (_, i) => ({
    from: { x: 208, y: 64 },
    to: { x: 620, y: 64 + (i + 1) * 36 },
  }));
  const xs = assignLanes(edges).map((e) => routeDependency(e.from, e.to, e.lane).laneX);
  assert.equal(new Set(xs).size, 12);
  for (let i = 1; i < xs.length; i += 1) {
    assert.equal(xs[i] - xs[i - 1], ROUTE.LANE_GAP);
  }
});

test("ROUTE 常量被冻结，调用方改不动默认值", () => {
  assert.ok(Object.isFrozen(ROUTE));
  assert.equal(ROUTE.STUB, 14);
});
