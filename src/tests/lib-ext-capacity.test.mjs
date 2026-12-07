/**
 * lib-ext-capacity.test — capacity 扩展能力的回归单测
 * 由 scripts/gen-lib-ext.mjs 生成；解构导出以兼容函数作为值传递的用例。
 */
import test from "node:test";
import assert from "node:assert/strict";
import * as ns from "../../js/lib/capacity.js";

const { makeResource, workDays, personDays, availableHours, loadHours, utilization, isOverAllocated, freeHours, teamCapacity, shortfall, allocate, rebalance, capacitySummary, teamSize, totalLoad, busiest, leastBusy, overAllocatedList, capacityRatio, slackHours, scaleCapacity, mergeResources, capacityByRole } = ns;

test("capacity.teamSize：资源数量", () => {
  assert.deepEqual(teamSize([1,2]), 2);
});

test("capacity.teamSize：资源数量", () => {
  assert.deepEqual(teamSize(null), 0);
});

test("capacity.totalLoad：总负荷小时", () => {
  assert.deepEqual(totalLoad([{loadHours:2},{loadHours:3}]), 5);
});

test("capacity.totalLoad：总负荷小时", () => {
  assert.deepEqual(totalLoad([]), 0);
});

test("capacity.busiest：负荷最重的资源", () => {
  assert.deepEqual(busiest([{id:"a",loadHours:1},{id:"b",loadHours:5}]).id, "b");
});

test("capacity.busiest：负荷最重的资源", () => {
  assert.deepEqual(busiest([]), null);
});

test("capacity.leastBusy：负荷最轻的资源", () => {
  assert.deepEqual(leastBusy([{id:"a",loadHours:1},{id:"b",loadHours:5}]).id, "a");
});

test("capacity.leastBusy：负荷最轻的资源", () => {
  assert.deepEqual(leastBusy([]), null);
});

test("capacity.overAllocatedList：超载资源列表", () => {
  assert.deepEqual(Array.isArray(overAllocatedList([])), true);
});

test("capacity.overAllocatedList：超载资源列表", () => {
  assert.deepEqual(overAllocatedList([{loadHours:10,hoursPerDay:8}]).length, 1);
});

test("capacity.capacityRatio：负荷 / 可用工时", () => {
  assert.deepEqual(capacityRatio({loadHours:4,hoursPerDay:8}), 0.5);
});

test("capacity.capacityRatio：负荷 / 可用工时", () => {
  assert.deepEqual(capacityRatio({}) >= 0, true);
});

test("capacity.slackHours：剩余可用工时", () => {
  assert.deepEqual(slackHours({loadHours:3,hoursPerDay:8}), 5);
});

test("capacity.slackHours：剩余可用工时", () => {
  assert.deepEqual(slackHours({}) >= 0, true);
});

test("capacity.scaleCapacity：按比例缩放负荷", () => {
  assert.deepEqual(scaleCapacity([{loadHours:2}], 2)[0].loadHours, 4);
});

test("capacity.scaleCapacity：按比例缩放负荷", () => {
  assert.deepEqual(scaleCapacity([], 2).length, 0);
});

test("capacity.mergeResources：合并两组资源", () => {
  assert.deepEqual(mergeResources([1],[2]).length, 2);
});

test("capacity.mergeResources：合并两组资源", () => {
  assert.deepEqual(mergeResources([], []).length, 0);
});

test("capacity.capacityByRole：按角色汇总负荷", () => {
  assert.deepEqual(capacityByRole([{role:"dev",loadHours:2},{role:"dev",loadHours:3}]).dev, 5);
});

test("capacity.capacityByRole：按角色汇总负荷", () => {
  assert.deepEqual(Object.keys(capacityByRole([])).length, 0);
});
