import test from "node:test";
import assert from "node:assert/strict";
import { logChange, auditTrail, filterByAction, changesFor, countByAction, describeChange, diffFields, latestAudit, auditCount, byActor } from "../features/audit.js";

test("audit.logChange 用例1：追加审计记录", () => {
  assert.deepEqual(logChange([], {action:'edit'}).length, 1);
});

test("audit.auditTrail 用例1：取最近 n 条审计", () => {
  assert.deepEqual(auditTrail([{id:1},{id:2}], 1).length, 1);
});

test("audit.filterByAction 用例1：按动作筛选", () => {
  assert.deepEqual(filterByAction([{action:'edit'}],'edit').length, 1);
});

test("audit.changesFor 用例1：某实体的变更记录", () => {
  assert.deepEqual(changesFor([{entityId:'t1'}],'t1').length, 1);
});

test("audit.countByAction 用例1：按动作计数", () => {
  assert.deepEqual(countByAction([{action:'edit'},{action:'edit'}]).edit, 2);
});

test("audit.describeChange 用例1：变更描述", () => {
  assert.deepEqual(describeChange({actor:'u1',action:'edit',entityId:'t1'}), 'u1 edit t1');
});

test("audit.diffFields 用例1：返回变更字段名", () => {
  assert.deepEqual(diffFields({a:1},{a:2,b:3}).sort(), ['a','b']);
});

test("audit.latestAudit 用例1：最新一条审计", () => {
  assert.deepEqual(latestAudit([{id:1}]).id, 1);
});

test("audit.latestAudit 用例2：最新一条审计", () => {
  assert.deepEqual(latestAudit([]), null);
});

test("audit.auditCount 用例1：审计条数", () => {
  assert.deepEqual(auditCount([1,2]), 2);
});

test("audit.byActor 用例1：按操作者筛选", () => {
  assert.deepEqual(byActor([{actor:'u1'}],'u1').length, 1);
});
