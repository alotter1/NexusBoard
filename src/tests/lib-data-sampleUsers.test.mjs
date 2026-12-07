import test from "node:test";
import assert from "node:assert/strict";
import { makeUser, makeUsers, roles, activeUsers, byRole, displayName } from "../data/sampleUsers.js";

test("sampleUsers.makeUser 用例1：构造一个用户样本", () => {
  assert.deepEqual(makeUser({name:'李四'}).name, '李四');
});

test("sampleUsers.makeUser 用例2：构造一个用户样本", () => {
  assert.deepEqual(makeUser().role, 'member');
});

test("sampleUsers.makeUsers 用例1：批量生成用户样本", () => {
  assert.deepEqual(makeUsers(2).length, 2);
});

test("sampleUsers.makeUsers 用例2：批量生成用户样本", () => {
  assert.deepEqual(makeUsers(0), []);
});

test("sampleUsers.roles 用例1：可用角色列表", () => {
  assert.deepEqual(roles().includes('admin'), true);
});

test("sampleUsers.roles 用例2：可用角色列表", () => {
  assert.deepEqual(roles().length, 4);
});

test("sampleUsers.activeUsers 用例1：筛选启用用户", () => {
  assert.deepEqual(activeUsers([{active:true},{active:false}]).length, 1);
});

test("sampleUsers.byRole 用例1：按角色筛选用户", () => {
  assert.deepEqual(byRole([{role:'admin'},{role:'member'}], 'admin').length, 1);
});

test("sampleUsers.displayName 用例1：用户显示名", () => {
  assert.deepEqual(displayName({name:'王五'}), '王五');
});

test("sampleUsers.displayName 用例2：用户显示名", () => {
  assert.deepEqual(displayName({}), '匿名');
});
