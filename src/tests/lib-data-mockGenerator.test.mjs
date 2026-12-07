import test from "node:test";
import assert from "node:assert/strict";
import { seededRandom, pick, genTitle, genTasks, genUsers, genDate } from "../data/mockGenerator.js";

test("mockGenerator.seededRandom 用例1：线性同余伪随机数生成器", () => {
  assert.deepEqual(typeof seededRandom(1), 'function');
});

test("mockGenerator.seededRandom 用例2：线性同余伪随机数生成器", () => {
  assert.deepEqual(seededRandom(1)() === seededRandom(1)(), true);
});

test("mockGenerator.pick 用例1：用随机函数挑一项", () => {
  assert.deepEqual(pick(['a','b'], () => 0), 'a');
});

test("mockGenerator.pick 用例2：用随机函数挑一项", () => {
  assert.deepEqual(pick([], () => 0), undefined);
});

test("mockGenerator.genTitle 用例1：生成随机标题", () => {
  assert.deepEqual(typeof genTitle(() => 0), 'string');
});

test("mockGenerator.genTitle 用例2：生成随机标题", () => {
  assert.deepEqual(genTitle(() => 0), '紧急需求');
});

test("mockGenerator.genTasks 用例1：批量生成模拟任务", () => {
  assert.deepEqual(genTasks(3).length, 3);
});

test("mockGenerator.genTasks 用例2：批量生成模拟任务", () => {
  assert.deepEqual(genTasks(0), []);
});

test("mockGenerator.genUsers 用例1：生成模拟用户名列表", () => {
  assert.deepEqual(genUsers(5), ['张三','李四','王五','赵六','张三']);
});

test("mockGenerator.genUsers 用例2：生成模拟用户名列表", () => {
  assert.deepEqual(genUsers(0), []);
});

test("mockGenerator.genDate 用例1：在起始日期后随机偏移天数", () => {
  assert.deepEqual(genDate('2026-01-01', 1, () => 0), '2026-01-01');
});
