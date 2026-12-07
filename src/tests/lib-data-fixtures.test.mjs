import test from "node:test";
import assert from "node:assert/strict";
import { emptySnapshot, miniSnapshot, withTasks, fixtureNames, loadFixture, countEntities } from "../data/fixtures.js";

test("fixtures.emptySnapshot 用例1：构造空快照", () => {
  assert.deepEqual(emptySnapshot().version, 8);
});

test("fixtures.emptySnapshot 用例2：构造空快照", () => {
  assert.deepEqual(emptySnapshot().tasks, []);
});

test("fixtures.miniSnapshot 用例1：构造含一项目一列一任务的迷你快照", () => {
  assert.deepEqual(miniSnapshot().tasks.length, 1);
});

test("fixtures.miniSnapshot 用例2：构造含一项目一列一任务的迷你快照", () => {
  assert.deepEqual(miniSnapshot().columns[0].name, '待办');
});

test("fixtures.withTasks 用例1：给快照附加任务", () => {
  assert.deepEqual(withTasks({tasks:[1]}, [2]).tasks, [1,2]);
});

test("fixtures.fixtureNames 用例1：可用夹具名称", () => {
  assert.deepEqual(fixtureNames(), ['empty','mini']);
});

test("fixtures.loadFixture 用例1：按名称加载夹具", () => {
  assert.deepEqual(loadFixture('mini').tasks.length, 1);
});

test("fixtures.loadFixture 用例2：按名称加载夹具", () => {
  assert.deepEqual(loadFixture('unknown'), null);
});

test("fixtures.countEntities 用例1：统计快照实体数", () => {
  assert.deepEqual(countEntities(miniSnapshot()), 3);
});
