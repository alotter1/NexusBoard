import test from "node:test";
import assert from "node:assert/strict";
import { versions, needsMigration, addFields, migrateTo6, isIdempotent, migrationLog } from "../data/migrations.js";

test("migrations.versions 用例1：迁移版本序列", () => {
  assert.deepEqual(versions()[5], 6);
});

test("migrations.versions 用例2：迁移版本序列", () => {
  assert.deepEqual(versions()[0], 1);
});

test("migrations.needsMigration 用例1：快照版本是否落后", () => {
  assert.deepEqual(needsMigration({version:3}), true);
});

test("migrations.needsMigration 用例2：快照版本是否落后", () => {
  assert.deepEqual(needsMigration({version:6}), true);
  assert.deepEqual(needsMigration({version:7}), true);
  assert.deepEqual(needsMigration({version:8}), false);
});

test("migrations.addFields 用例1：只补缺失字段，不改已有值", () => {
  assert.deepEqual(addFields({a:1}, {a:9,b:2}), {'a':1,'b':2});
});

test("migrations.migrateTo6 用例1：把旧快照补到 v6 结构", () => {
  assert.deepEqual(migrateTo6({version:4}).version, 6);
});

test("migrations.migrateTo6 用例2：把旧快照补到 v6 结构", () => {
  assert.deepEqual(migrateTo6({}).savedViews, []);
});

test("migrations.isIdempotent 用例1：两次迁移结果是否一致", () => {
  assert.deepEqual(isIdempotent({version:4}), true);
});

test("migrations.migrationLog 用例1：生成迁移日志文本", () => {
  assert.deepEqual(migrationLog(4, 6), 'migrate v4 -> v6');
});
