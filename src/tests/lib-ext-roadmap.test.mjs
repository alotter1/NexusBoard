/**
 * lib-ext-roadmap.test — roadmap 扩展能力的回归单测
 * 由 scripts/gen-lib-ext.mjs 生成；解构导出以兼容函数作为值传递的用例。
 */
import test from "node:test";
import assert from "node:assert/strict";
import * as ns from "../../js/lib/roadmap.js";

const { makeItem, addItem, sortByStart, groupByProject, overlaps, timelineRange, daysBetween, progressAt, activeItems, statusOf, laneAssign, milestoneMarkers, roadmapSummary, itemSpan, laneCount, byStatus, atRisk, completedItems, itemById, removeItem, milestoneCount, roadmapSpan, laneOf } = ns;

test("roadmap.itemSpan：路线图条目的跨度天数", () => {
  assert.deepEqual(typeof itemSpan({start:"2026-01-01",end:"2026-01-03"}), "number");
});

test("roadmap.itemSpan：路线图条目的跨度天数", () => {
  assert.deepEqual(itemSpan({start:"2026-01-01",end:"2026-01-01"}), 0);
});

test("roadmap.laneCount：占用泳道数", () => {
  assert.deepEqual(laneCount([{lane:0},{lane:1},{lane:0}]), 2);
});

test("roadmap.laneCount：占用泳道数", () => {
  assert.deepEqual(laneCount([]), 0);
});

test("roadmap.byStatus：按状态筛选条目", () => {
  assert.deepEqual(byStatus([{status:"done"},{status:"todo"}], "done").length, 1);
});

test("roadmap.byStatus：按状态筛选条目", () => {
  assert.deepEqual(byStatus([], "x").length, 0);
});

test("roadmap.atRisk：风险条目数", () => {
  assert.deepEqual(atRisk([{status:"risk"},{status:"ok"}]), 1);
});

test("roadmap.atRisk：风险条目数", () => {
  assert.deepEqual(atRisk([]), 0);
});

test("roadmap.completedItems：已完成条目数", () => {
  assert.deepEqual(completedItems([{progress:1},{progress:0.5}]), 1);
});

test("roadmap.completedItems：已完成条目数", () => {
  assert.deepEqual(completedItems([]), 0);
});

test("roadmap.itemById：按 id 取条目", () => {
  assert.deepEqual(itemById([{id:"x"}], "x").id, "x");
});

test("roadmap.itemById：按 id 取条目", () => {
  assert.deepEqual(itemById([], "x"), null);
});

test("roadmap.removeItem：移除条目（不改入参）", () => {
  assert.deepEqual(removeItem([{id:"a"},{id:"b"}], "a").length, 1);
});

test("roadmap.removeItem：移除条目（不改入参）", () => {
  assert.deepEqual(removeItem([], "a").length, 0);
});

test("roadmap.milestoneCount：里程碑数量", () => {
  assert.deepEqual(milestoneCount([{milestone:true},{milestone:false}]), 1);
});

test("roadmap.milestoneCount：里程碑数量", () => {
  assert.deepEqual(milestoneCount([]), 0);
});

test("roadmap.roadmapSpan：整体起止天数", () => {
  assert.deepEqual(roadmapSpan([{start:"2026-01-01",end:"2026-01-03"}]), 2);
});

test("roadmap.roadmapSpan：整体起止天数", () => {
  assert.deepEqual(roadmapSpan([]), 0);
});

test("roadmap.laneOf：取某泳道的条目", () => {
  assert.deepEqual(laneOf([{lane:0},{lane:1}], 1).length, 1);
});

test("roadmap.laneOf：取某泳道的条目", () => {
  assert.deepEqual(laneOf([], 0).length, 0);
});
