import test from "node:test";
import assert from "node:assert/strict";
import { chunk, unique, flatten, groupBy, intersection, difference, union, range, zip, partition, compact } from "../utils/array.js";

test("array.chunk 用例1：按 size 把数组切成若干块；size<1 返回空数组", () => {
  assert.deepEqual(chunk([1,2,3,4,5], 2), [[1,2],[3,4],[5]]);
});

test("array.chunk 用例2：按 size 把数组切成若干块；size<1 返回空数组", () => {
  assert.deepEqual(chunk([], 3), []);
});

test("array.unique 用例1：按值去重，保持首次出现顺序", () => {
  assert.deepEqual(unique([1,2,2,3,1]), [1,2,3]);
});

test("array.unique 用例2：按值去重，保持首次出现顺序", () => {
  assert.deepEqual(unique([]), []);
});

test("array.flatten 用例1：递归扁平化一层或多层嵌套数组", () => {
  assert.deepEqual(flatten([1,[2,[3,4]],5]), [1,2,3,4,5]);
});

test("array.flatten 用例2：递归扁平化一层或多层嵌套数组", () => {
  assert.deepEqual(flatten([]), []);
});

test("array.groupBy 用例1：按 keyFn 返回值分组，返回普通对象", () => {
  assert.deepEqual(groupBy([1,2,3,4], n => n % 2), {"0":[2,4],"1":[1,3]});
});

test("array.groupBy 用例2：按 keyFn 返回值分组，返回普通对象", () => {
  assert.deepEqual(groupBy([], x => x), {});
});

test("array.intersection 用例1：返回同时存在于两个数组的唯一值", () => {
  assert.deepEqual(intersection([1,2,3],[2,3,4]), [2,3]);
});

test("array.intersection 用例2：返回同时存在于两个数组的唯一值", () => {
  assert.deepEqual(intersection([1],[2]), []);
});

test("array.difference 用例1：返回在 a 中但不在 b 中的唯一值", () => {
  assert.deepEqual(difference([1,2,3],[2]), [1,3]);
});

test("array.difference 用例2：返回在 a 中但不在 b 中的唯一值", () => {
  assert.deepEqual(difference([1,2],[]), [1,2]);
});

test("array.union 用例1：返回两个数组的并集（唯一值）", () => {
  assert.deepEqual(union([1,2],[2,3]), [1,2,3]);
});

test("array.union 用例2：返回两个数组的并集（唯一值）", () => {
  assert.deepEqual(union([],[]), []);
});

test("array.range 用例1：生成 [start,end) 的等差序列；step<=0 返回空数组", () => {
  assert.deepEqual(range(1,6,2), [1,3,5]);
});

test("array.range 用例2：生成 [start,end) 的等差序列；step<=0 返回空数组", () => {
  assert.deepEqual(range(3,1), []);
});

test("array.zip 用例1：按下标配对两个数组，长度取较短者", () => {
  assert.deepEqual(zip([1,2],['a','b','c']), [[1,'a'],[2,'b']]);
});

test("array.zip 用例2：按下标配对两个数组，长度取较短者", () => {
  assert.deepEqual(zip([],[]), []);
});

test("array.partition 用例1：按 pred 把数组分成 [满足, 不满足] 两组", () => {
  assert.deepEqual(partition([1,2,3,4], n => n % 2 === 0), [[2,4],[1,3]]);
});

test("array.partition 用例2：按 pred 把数组分成 [满足, 不满足] 两组", () => {
  assert.deepEqual(partition([], x => true), [[],[]]);
});

test("array.compact 用例1：去掉所有假值（null/undefined/0/''/false/NaN）", () => {
  assert.deepEqual(compact([0,1,false,2,'',3,null]), [1,2,3]);
});

test("array.compact 用例2：去掉所有假值（null/undefined/0/''/false/NaN）", () => {
  assert.deepEqual(compact([NaN,0]), []);
});
