import test from "node:test";
import assert from "node:assert/strict";
import { seedColumn, defaultColumns, seedProject, seedSnapshot, seedTask, withSeedTasks } from "../data/seed.js";

test("seed.seedColumn 用例1：构造一列种子", () => {
  assert.deepEqual(seedColumn('待办','p1').name, '待办');
});

test("seed.defaultColumns 用例1：默认三列", () => {
  assert.deepEqual(defaultColumns('p1').length, 3);
});

test("seed.defaultColumns 用例2：默认三列", () => {
  assert.deepEqual(defaultColumns('p1')[2].name, '已完成');
});

test("seed.seedProject 用例1：构造项目种子", () => {
  assert.deepEqual(seedProject('X').name, 'X');
});

test("seed.seedSnapshot 用例1：构造完整种子快照", () => {
  assert.deepEqual(seedSnapshot().columns.length, 3);
});

test("seed.seedSnapshot 用例2：构造完整种子快照", () => {
  assert.deepEqual(seedSnapshot().version, 8);
});

test("seed.seedTask 用例1：构造任务种子", () => {
  assert.deepEqual(seedTask('A','c1').title, 'A');
});

test("seed.seedTask 用例2：构造任务种子", () => {
  assert.deepEqual(seedTask('A','c1').done, false);
});

test("seed.withSeedTasks 用例1：批量构造任务种子", () => {
  assert.deepEqual(withSeedTasks(['A','B'],'c1').length, 2);
});
