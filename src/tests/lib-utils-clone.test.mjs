import test from "node:test";
import assert from "node:assert/strict";
import { deepClone, shallowClone, cloneWith, cloneExcept, isPlainObject, copyArray } from "../utils/clone.js";

test("clone.deepClone 用例1：结构化深克隆（支持数组/对象/日期）", () => {
  assert.deepEqual(deepClone({a:[1,{b:2}]}), {'a':[1,{'b':2}]});
});

test("clone.deepClone 用例2：结构化深克隆（支持数组/对象/日期）", () => {
  assert.deepEqual(deepClone(5), 5);
});

test("clone.shallowClone 用例1：浅克隆", () => {
  assert.deepEqual(shallowClone([1,2]), [1,2]);
});

test("clone.shallowClone 用例2：浅克隆", () => {
  assert.deepEqual(shallowClone({a:1}), {'a':1});
});

test("clone.cloneWith 用例1：深克隆并对每个键应用 transform", () => {
  assert.deepEqual(cloneWith({a:1,b:2}, (k,v) => v * 2), {'a':2,'b':4});
});

test("clone.cloneExcept 用例1：深克隆后剔除指定键", () => {
  assert.deepEqual(cloneExcept({a:1,b:2}, ['a']), {'b':2});
});

test("clone.isPlainObject 用例1：是否普通对象", () => {
  assert.deepEqual(isPlainObject({}), true);
});

test("clone.isPlainObject 用例2：是否普通对象", () => {
  assert.deepEqual(isPlainObject([]), false);
});

test("clone.copyArray 用例1：复制数组", () => {
  assert.deepEqual(copyArray([1,2]), [1,2]);
});

test("clone.copyArray 用例2：复制数组", () => {
  assert.deepEqual(copyArray(null), []);
});
