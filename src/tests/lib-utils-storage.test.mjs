import test from "node:test";
import assert from "node:assert/strict";
import { makeKey, safeParse, safeStringify, isQuotaError, withTimestamp, stripMeta } from "../utils/storage.js";

test("storage.makeKey 用例1：生成命名空间存储键", () => {
  assert.deepEqual(makeKey('data','main'), 'nexusboard.data.main.v1');
});

test("storage.safeParse 用例1：安全解析 JSON", () => {
  assert.deepEqual(safeParse('{"a":1}'), {'a':1});
});

test("storage.safeParse 用例2：安全解析 JSON", () => {
  assert.deepEqual(safeParse('bad', 0), 0);
});

test("storage.safeStringify 用例1：安全序列化，失败返回空串", () => {
  assert.deepEqual(safeStringify({a:1}), '{"a":1}');
});

test("storage.safeStringify 用例2：安全序列化，失败返回空串", () => {
  assert.deepEqual(safeStringify(undefined), '');
});

test("storage.isQuotaError 用例1：是否存储配额错误", () => {
  assert.deepEqual(isQuotaError({name:'QuotaExceededError'}), true);
});

test("storage.isQuotaError 用例2：是否存储配额错误", () => {
  assert.deepEqual(isQuotaError(new Error('x')), false);
});

test("storage.withTimestamp 用例1：给数据附加时间戳字段", () => {
  assert.deepEqual(withTimestamp({a:1}, 100).savedAt, 100);
});

test("storage.stripMeta 用例1：去掉内部元数据字段", () => {
  assert.deepEqual(stripMeta({a:1,savedAt:9}), {'a':1});
});
