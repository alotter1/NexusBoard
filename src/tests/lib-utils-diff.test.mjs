import test from "node:test";
import assert from "node:assert/strict";
import { arrayDiff, objectDiff, deepEqual, commonKeys, isSubset, diffCount } from "../utils/diff.js";

test("diff.arrayDiff 用例1：返回 {added, removed} 两个数组", () => {
  assert.deepEqual(arrayDiff([1,2],[2,3]), {'added':[3],'removed':[1]});
});

test("diff.arrayDiff 用例2：返回 {added, removed} 两个数组", () => {
  assert.deepEqual(arrayDiff([],[]), {'added':[],'removed':[]});
});

test("diff.objectDiff 用例1：返回键层面 {added, removed, changed}", () => {
  assert.deepEqual(objectDiff({a:1},{b:2}), {'added':['b'],'removed':['a'],'changed':[]});
});

test("diff.objectDiff 用例2：返回键层面 {added, removed, changed}", () => {
  assert.deepEqual(objectDiff({x:1},{x:2}), {'added':[],'removed':[],'changed':['x']});
});

test("diff.deepEqual 用例1：结构化深比较", () => {
  assert.deepEqual(deepEqual({a:[1,2]},{a:[1,2]}), true);
});

test("diff.deepEqual 用例2：结构化深比较", () => {
  assert.deepEqual(deepEqual({a:1},{a:2}), false);
});

test("diff.commonKeys 用例1：两个对象共有的键", () => {
  assert.deepEqual(commonKeys({a:1,b:2},{b:3}), ['b']);
});

test("diff.commonKeys 用例2：两个对象共有的键", () => {
  assert.deepEqual(commonKeys({}, {}), []);
});

test("diff.isSubset 用例1：a 的所有键是否都出现在 b 且值相等", () => {
  assert.deepEqual(isSubset({a:1},{a:1,b:2}), true);
});

test("diff.isSubset 用例2：a 的所有键是否都出现在 b 且值相等", () => {
  assert.deepEqual(isSubset({a:1},{a:2}), false);
});

test("diff.diffCount 用例1：数组差异总数", () => {
  assert.deepEqual(diffCount([1,2],[2,3]), 2);
});

test("diff.diffCount 用例2：数组差异总数", () => {
  assert.deepEqual(diffCount([1],[1]), 0);
});
