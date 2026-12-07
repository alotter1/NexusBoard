import test from "node:test";
import assert from "node:assert/strict";
import { addToBacklog, removeFromBacklog, backlogItems, backlogSize, prioritize, estimatePoints, velocity, groom, topItems, backlogHealth } from "../features/backlog.js";

test("backlog.addToBacklog 用例1：加入待办池", () => {
  assert.deepEqual(addToBacklog([], {id:1}).length, 1);
});

test("backlog.removeFromBacklog 用例1：移出待办池", () => {
  assert.deepEqual(removeFromBacklog([{id:1},{id:2}], 1).length, 1);
});

test("backlog.backlogItems 用例1：筛选待办池条目", () => {
  assert.deepEqual(backlogItems([{inBacklog:true},{}]).length, 1);
});

test("backlog.backlogSize 用例1：待办池规模", () => {
  assert.deepEqual(backlogSize([{inBacklog:true}]), 1);
});

test("backlog.prioritize 用例1：按分数降序排列", () => {
  assert.deepEqual(prioritize([{score:1},{score:3}]).map(x=>x.score), [3,1]);
});

test("backlog.estimatePoints 用例1：故事点合计", () => {
  assert.deepEqual(estimatePoints([{points:3},{points:5}]), 8);
});

test("backlog.velocity 用例1：平均速度", () => {
  assert.deepEqual(velocity([3,5,4]), 4);
});

test("backlog.groom 用例1：剔除无效待办", () => {
  assert.deepEqual(groom([{title:'a'},{title:''}]).length, 1);
});

test("backlog.topItems 用例1：取分数最高的 n 条", () => {
  assert.deepEqual(topItems([{score:1},{score:3}], 1).length, 1);
});

test("backlog.backlogHealth 用例1：待办池健康度（有估计的比例）", () => {
  assert.deepEqual(backlogHealth([{inBacklog:true,points:2}]), 1);
});
