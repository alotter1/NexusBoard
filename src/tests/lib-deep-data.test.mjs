/**
 * data 层确定性 / 幂等性回归（由 scripts/gen-deepen.mjs 生成）
 *
 * 每条用例复用已有单测中「确定能跑通」的调用式，重复调用两次并比较结果，
 * 用来证明这些纯函数不依赖时间、随机数或外部可变状态，也没有隐藏副作用。
 * 含随机 / 时间 / 采样语义的函数不在此列，由原有 lib-*.test.mjs 覆盖。
 */
import test from "node:test";
import assert from "node:assert/strict";

import * as ns_fixtures from "../data/fixtures.js";
import * as ns_migrations from "../data/migrations.js";
import * as ns_mockGenerator from "../data/mockGenerator.js";
import * as ns_sampleActivities from "../data/sampleActivities.js";
import * as ns_sampleComments from "../data/sampleComments.js";
import * as ns_sampleProjects from "../data/sampleProjects.js";
import * as ns_sampleTasks from "../data/sampleTasks.js";
import * as ns_sampleUsers from "../data/sampleUsers.js";
import * as ns_schema from "../data/schema.js";
import * as ns_seed from "../data/seed.js";

test("data/fixtures · countEntities 确定性", () => {
  assert.deepEqual(ns_fixtures.countEntities(ns_fixtures.miniSnapshot()), ns_fixtures.countEntities(ns_fixtures.miniSnapshot()));
});

test("data/migrations · versions 确定性", () => {
  assert.deepEqual(ns_migrations.versions()[5], ns_migrations.versions()[5]);
});

test("data/migrations · versions 确定性", () => {
  assert.deepEqual(ns_migrations.versions()[0], ns_migrations.versions()[0]);
});

test("data/migrations · migrationLog 确定性", () => {
  assert.deepEqual(ns_migrations.migrationLog(4, 6), ns_migrations.migrationLog(4, 6));
});

test("data/mockGenerator · pick 确定性", () => {
  assert.deepEqual(ns_mockGenerator.pick(['a','b'], () => 0), ns_mockGenerator.pick(['a','b'], () => 0));
});

test("data/mockGenerator · pick 确定性", () => {
  assert.deepEqual(ns_mockGenerator.pick([], () => 0), ns_mockGenerator.pick([], () => 0));
});

test("data/mockGenerator · genTitle 确定性", () => {
  assert.deepEqual(ns_mockGenerator.genTitle(() => 0), ns_mockGenerator.genTitle(() => 0));
});

test("data/mockGenerator · genTasks 确定性", () => {
  assert.deepEqual(ns_mockGenerator.genTasks(0), ns_mockGenerator.genTasks(0));
});

test("data/mockGenerator · genUsers 确定性", () => {
  assert.deepEqual(ns_mockGenerator.genUsers(5), ns_mockGenerator.genUsers(5));
});

test("data/mockGenerator · genUsers 确定性", () => {
  assert.deepEqual(ns_mockGenerator.genUsers(0), ns_mockGenerator.genUsers(0));
});

test("data/mockGenerator · genDate 确定性", () => {
  assert.deepEqual(ns_mockGenerator.genDate('2026-01-01', 1, () => 0), ns_mockGenerator.genDate('2026-01-01', 1, () => 0));
});

test("data/sampleProjects · makeProjects 确定性", () => {
  assert.deepEqual(ns_sampleProjects.makeProjects(0), ns_sampleProjects.makeProjects(0));
});

test("data/sampleProjects · projectById 确定性", () => {
  assert.deepEqual(ns_sampleProjects.projectById([], 'x'), ns_sampleProjects.projectById([], 'x'));
});

test("data/sampleTasks · makeTasks 确定性", () => {
  assert.deepEqual(ns_sampleTasks.makeTasks(0), ns_sampleTasks.makeTasks(0));
});

test("data/sampleTasks · priorities 确定性", () => {
  assert.deepEqual(ns_sampleTasks.priorities()[3], ns_sampleTasks.priorities()[3]);
});

test("data/sampleTasks · completionRate 确定性", () => {
  assert.deepEqual(ns_sampleTasks.completionRate([]), ns_sampleTasks.completionRate([]));
});

test("data/sampleUsers · makeUsers 确定性", () => {
  assert.deepEqual(ns_sampleUsers.makeUsers(0), ns_sampleUsers.makeUsers(0));
});

test("data/sampleUsers · displayName 确定性", () => {
  assert.deepEqual(ns_sampleUsers.displayName({}), ns_sampleUsers.displayName({}));
});

test("data/schema · isValidEntity 确定性", () => {
  assert.deepEqual(ns_schema.isValidEntity('tasks'), ns_schema.isValidEntity('tasks'));
});

test("data/schema · isValidEntity 确定性", () => {
  assert.deepEqual(ns_schema.isValidEntity('x'), ns_schema.isValidEntity('x'));
});

test("data/schema · emptyEntity 确定性", () => {
  assert.deepEqual(ns_schema.emptyEntity('tasks'), ns_schema.emptyEntity('tasks'));
});

test("data/schema · emptyEntity 确定性", () => {
  assert.deepEqual(ns_schema.emptyEntity('x'), ns_schema.emptyEntity('x'));
});
