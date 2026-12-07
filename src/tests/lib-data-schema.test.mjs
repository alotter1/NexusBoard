import test from "node:test";
import assert from "node:assert/strict";
import { entityNames, isValidEntity, emptyEntity, taskShape, validateTask, normalizeSnapshot } from "../data/schema.js";

test("schema.entityNames 用例1：快照实体名列表", () => {
  assert.deepEqual(entityNames().includes('tasks'), true);
});

test("schema.isValidEntity 用例1：是否合法实体名", () => {
  assert.deepEqual(isValidEntity('tasks'), true);
});

test("schema.isValidEntity 用例2：是否合法实体名", () => {
  assert.deepEqual(isValidEntity('x'), false);
});

test("schema.emptyEntity 用例1：返回某实体的空容器", () => {
  assert.deepEqual(emptyEntity('tasks'), []);
});

test("schema.emptyEntity 用例2：返回某实体的空容器", () => {
  assert.deepEqual(emptyEntity('x'), null);
});

test("schema.taskShape 用例1：任务必填字段", () => {
  assert.deepEqual(taskShape().includes('title'), true);
});

test("schema.validateTask 用例1：校验任务必填字段，返回缺失字段数组", () => {
  assert.deepEqual(validateTask({id:'t1'}), ['title','columnId']);
});

test("schema.validateTask 用例2：校验任务必填字段，返回缺失字段数组", () => {
  assert.deepEqual(validateTask({id:'t1',title:'x',columnId:'c1'}), []);
});

test("schema.normalizeSnapshot 用例1：补全快照实体容器", () => {
  assert.deepEqual(normalizeSnapshot({}).tasks, []);
});

test("schema.normalizeSnapshot 用例2：补全快照实体容器", () => {
  assert.deepEqual(normalizeSnapshot({tasks:[1]}).tasks, [1]);
});
