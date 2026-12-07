import test from "node:test";
import assert from "node:assert/strict";
import { makeGoal, updateProgress, isAchieved, goalsByStatus, averageProgress, linkTask, milestoneOf, sortByProgress, goalSummary, nextGoal } from "../features/goal.js";

test("goal.makeGoal 用例1：构造目标", () => {
  assert.deepEqual(makeGoal('X').title, 'X');
});

test("goal.updateProgress 用例1：更新进度（0~100）", () => {
  assert.deepEqual(updateProgress({}, 120).progress, 100);
});

test("goal.isAchieved 用例1：目标是否达成", () => {
  assert.deepEqual(isAchieved({progress:100}), true);
});

test("goal.goalsByStatus 用例1：按状态分组", () => {
  assert.deepEqual(goalsByStatus([{progress:100},{}]).achieved.length, 1);
});

test("goal.averageProgress 用例1：平均进度", () => {
  assert.deepEqual(averageProgress([{progress:50},{progress:100}]), 75);
});

test("goal.linkTask 用例1：关联任务", () => {
  assert.deepEqual(linkTask({},'t1').taskIds, ['t1']);
});

test("goal.milestoneOf 用例1：提取所有里程碑目标", () => {
  assert.deepEqual(milestoneOf([{milestone:true},{}]).length, 1);
});

test("goal.sortByProgress 用例1：按进度排序", () => {
  assert.deepEqual(sortByProgress([{progress:80},{progress:20}]).map(g=>g.progress), [20,80]);
});

test("goal.goalSummary 用例1：目标摘要", () => {
  assert.deepEqual(goalSummary([{progress:100}]).achieved, 1);
});

test("goal.nextGoal 用例1：取进度最低的未完成目标", () => {
  assert.deepEqual(nextGoal([{progress:10},{progress:100}]).progress, 10);
});
