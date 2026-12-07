import test from "node:test";
import assert from "node:assert/strict";
import {
  CARD_KEYS,
  DASHBOARD_CARDS,
  defaultLayout,
  isVisible,
  moveCard,
  normalizeLayout,
  orderFor,
  resetLayout,
  summarize,
  toggleHidden,
} from "../../js/lib/dashboard-layout.js";

test("缺省布局：规范顺序、无隐藏", () => {
  const layout = defaultLayout();
  assert.deepEqual(layout.order, CARD_KEYS);
  assert.deepEqual(layout.hidden, []);
  assert.equal(new Set(CARD_KEYS).size, CARD_KEYS.length);
});

test("卡片表里 key 与标题都非空且不重复", () => {
  for (const card of DASHBOARD_CARDS) {
    assert.ok(card.key && card.title && card.hint, `卡片字段不全：${card.key}`);
  }
  assert.equal(new Set(DASHBOARD_CARDS.map((c) => c.key)).size, DASHBOARD_CARDS.length);
});

test("归一化：非法输入退回缺省，不抛错", () => {
  for (const bad of [null, undefined, 0, "x", [], { order: "status" }]) {
    assert.deepEqual(normalizeLayout(bad).order, CARD_KEYS);
  }
});

test("归一化：补上缺失的卡片，丢掉不认识的键", () => {
  const layout = normalizeLayout({ order: ["cycle", "ghost", "status"] });
  assert.deepEqual(layout.order.slice(0, 2), ["cycle", "status"]);
  assert.equal(layout.order.includes("ghost"), false);
  assert.equal(layout.order.length, CARD_KEYS.length);
});

test("归一化：顺序里的重复项只保留第一次", () => {
  const layout = normalizeLayout({ order: ["status", "status", "trend"] });
  assert.equal(layout.order.filter((k) => k === "status").length, 1);
  assert.equal(layout.order.length, CARD_KEYS.length);
});

test("归一化：hidden 去重、去非法、去未知", () => {
  const layout = normalizeLayout({ hidden: ["trend", "trend", "nope", 3] });
  assert.deepEqual(layout.hidden, ["trend"]);
});

test("容器内排序：只影响本容器，且按全局顺序", () => {
  const layout = { order: ["cycle", "trend", "status", ...CARD_KEYS.filter((k) => !["cycle", "status", "trend"].includes(k))] };
  assert.deepEqual(orderFor(["status", "trend"], layout), ["trend", "status"]);
  assert.deepEqual(orderFor(["status", "trend"], defaultLayout()), ["status", "trend"]);
});

test("容器内排序：不认识的卡片排到末尾而不是丢掉", () => {
  assert.deepEqual(orderFor(["status", "ghost"], defaultLayout()), ["status", "ghost"]);
});

test("上移：与同容器前一张交换", () => {
  const layout = moveCard(defaultLayout(), "trend", "up", ["status", "priority", "trend"]);
  assert.deepEqual(orderFor(["status", "priority", "trend"], layout), ["status", "trend", "priority"]);
});

test("上移：已经是第一张时不动", () => {
  const layout = moveCard(defaultLayout(), "status", "up", ["status", "priority"]);
  assert.deepEqual(layout.order, CARD_KEYS);
});

test("下移：已经是最后一张时不动", () => {
  const layout = moveCard(defaultLayout(), "priority", "down", ["status", "priority"]);
  assert.deepEqual(layout.order, CARD_KEYS);
});

test("跨容器不互相干扰：只换两者位置，其余相对次序不变", () => {
  const layout = moveCard(defaultLayout(), "cycle", "up", ["burndown", "cycle"]);
  const after = layout.order.indexOf("cycle");
  assert.ok(after < layout.order.indexOf("burndown"));
  // 其他卡片之间的相对顺序保持一致
  const others = CARD_KEYS.filter((k) => k !== "cycle" && k !== "burndown");
  assert.deepEqual(
    layout.order.filter((k) => others.includes(k)),
    others
  );
});

test("隐藏与恢复：toggleHidden 往返一次回到原状", () => {
  const hiddenOnce = toggleHidden(defaultLayout(), "cycle");
  assert.equal(isVisible(hiddenOnce, "cycle"), false);
  const back = toggleHidden(hiddenOnce, "cycle");
  assert.equal(isVisible(back, "cycle"), true);
  assert.deepEqual(back.hidden, []);
});

test("隐藏未知卡片不产生副作用", () => {
  assert.deepEqual(toggleHidden(defaultLayout(), "nope").hidden, []);
});

test("moveCard / toggleHidden 不修改传入的布局", () => {
  const layout = defaultLayout();
  const snapshot = JSON.stringify(layout);
  moveCard(layout, "cycle", "up", ["burndown", "cycle"]);
  toggleHidden(layout, "cycle");
  assert.equal(JSON.stringify(layout), snapshot);
});

test("恢复缺省与摘要", () => {
  assert.deepEqual(resetLayout(), defaultLayout());
  assert.match(summarize(defaultLayout()), new RegExp(`${CARD_KEYS.length} 张`));
  assert.match(summarize(toggleHidden(defaultLayout(), "cycle")), /隐藏 1 张/);
});
