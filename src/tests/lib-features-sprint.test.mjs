import test from "node:test";
import assert from "node:assert/strict";
import { makeSprint, isActive, sprintTasks, velocity, burndown, remainingPoints, progress, sortByEnd, sprintSummary, canComplete } from "../features/sprint.js";

test("sprint.makeSprint 用例1：构造迭代", () => {
  assert.deepEqual(makeSprint('S1').name, 'S1');
});

test("sprint.isActive 用例1：迭代是否进行中", () => {
  assert.deepEqual(isActive({start:'2026-01-01',end:'2026-01-10'},'2026-01-05'), true);
});

test("sprint.sprintTasks 用例1：取迭代内任务", () => {
  assert.deepEqual(sprintTasks([{sprintId:'s1'}],'s1').length, 1);
});

test("sprint.velocity 用例1：平均速度", () => {
  assert.deepEqual(velocity([{points:5},{points:7}]), 6);
});

test("sprint.burndown 用例1：燃尽序列（按剩余数）", () => {
  assert.deepEqual(burndown([{doneDay:0},{doneDay:1}], 3), [1,0,0]);
});

test("sprint.remainingPoints 用例1：剩余故事点", () => {
  assert.deepEqual(remainingPoints([{done:false,points:3},{done:true,points:5}]), 3);
});

test("sprint.progress 用例1：迭代进度", () => {
  assert.deepEqual(progress([{done:true},{}]), 0.5);
});

test("sprint.sortByEnd 用例1：按结束日排序", () => {
  assert.deepEqual(sortByEnd([{end:'b'},{end:'a'}]).map(s=>s.end), ['a','b']);
});

test("sprint.sprintSummary 用例1：迭代摘要", () => {
  assert.deepEqual(sprintSummary({id:'s1',name:'A'},[{sprintId:'s1',done:true}]).done, 1);
});

test("sprint.canComplete 用例1：迭代是否可完成（全部完成）", () => {
  assert.deepEqual(canComplete([{done:true}]), true);
});

test("sprint.canComplete 用例2：迭代是否可完成（全部完成）", () => {
  assert.deepEqual(canComplete([{done:false}]), false);
});
