import test from "node:test";
import assert from "node:assert/strict";
import { addDependency, removeDependency, prerequisites, dependents, hasCycle, wouldCycle, topoSort, depth, dependencyCount, independentTasks } from "../features/dependency.js";

test("dependency.addDependency 用例1：添加依赖边", () => {
  assert.deepEqual(addDependency([],'a','b').length, 1);
});

test("dependency.addDependency 用例2：添加依赖边", () => {
  assert.deepEqual(addDependency([],'a','a').length, 0);
});

test("dependency.removeDependency 用例1：移除依赖边", () => {
  assert.deepEqual(removeDependency([{from:'a',to:'b'}],'a','b').length, 0);
});

test("dependency.prerequisites 用例1：某任务的前置", () => {
  assert.deepEqual(prerequisites([{from:'a',to:'b'}],'b'), ['a']);
});

test("dependency.dependents 用例1：某任务的后继", () => {
  assert.deepEqual(dependents([{from:'a',to:'b'}],'a'), ['b']);
});

test("dependency.hasCycle 用例1：是否存在环", () => {
  assert.deepEqual(hasCycle([{from:'a',to:'b'},{from:'b',to:'a'}]), true);
});

test("dependency.hasCycle 用例2：是否存在环", () => {
  assert.deepEqual(hasCycle([{from:'a',to:'b'}]), false);
});

test("dependency.wouldCycle 用例1：加边是否成环", () => {
  assert.deepEqual(wouldCycle([{from:'a',to:'b'}],'b','a'), true);
});

test("dependency.topoSort 用例1：拓扑排序", () => {
  assert.deepEqual(topoSort([{from:'a',to:'b'}],['a','b']), ['a','b']);
});

test("dependency.depth 用例1：依赖深度", () => {
  assert.deepEqual(depth([{from:'a',to:'b'}],'b'), 1);
});

test("dependency.dependencyCount 用例1：依赖边数量", () => {
  assert.deepEqual(dependencyCount([{},{}]), 2);
});

test("dependency.independentTasks 用例1：无依赖的任务", () => {
  assert.deepEqual(independentTasks([{from:'a',to:'b'}],['a','b','c']), ['c']);
});
