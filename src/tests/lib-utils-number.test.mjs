import test from "node:test";
import assert from "node:assert/strict";
import { clamp, round, lerp, sum, average, median, gcd, lcm, isBetween, toNumberOr, percentile } from "../utils/number.js";

test("number.clamp 用例1：把数字夹在 [min,max] 区间", () => {
  assert.deepEqual(clamp(5,0,3), 3);
});

test("number.clamp 用例2：把数字夹在 [min,max] 区间", () => {
  assert.deepEqual(clamp(-2,0,3), 0);
});

test("number.round 用例1：按小数位数四舍五入", () => {
  assert.deepEqual(round(1.2345, 2), 1.23);
});

test("number.round 用例2：按小数位数四舍五入", () => {
  assert.deepEqual(round(1.6), 2);
});

test("number.lerp 用例1：线性插值 a + (b-a)*t", () => {
  assert.deepEqual(lerp(0,10,0.25), 2.5);
});

test("number.lerp 用例2：线性插值 a + (b-a)*t", () => {
  assert.deepEqual(lerp(5,5,0.7), 5);
});

test("number.sum 用例1：数组求和，空数组为 0", () => {
  assert.deepEqual(sum([1,2,3]), 6);
});

test("number.sum 用例2：数组求和，空数组为 0", () => {
  assert.deepEqual(sum([]), 0);
});

test("number.average 用例1：数组平均值，空数组为 0", () => {
  assert.deepEqual(average([2,4,6]), 4);
});

test("number.average 用例2：数组平均值，空数组为 0", () => {
  assert.deepEqual(average([]), 0);
});

test("number.median 用例1：中位数，空数组为 0", () => {
  assert.deepEqual(median([3,1,2]), 2);
});

test("number.median 用例2：中位数，空数组为 0", () => {
  assert.deepEqual(median([1,2,3,4]), 2.5);
});

test("number.gcd 用例1：最大公约数（非负）", () => {
  assert.deepEqual(gcd(12,18), 6);
});

test("number.gcd 用例2：最大公约数（非负）", () => {
  assert.deepEqual(gcd(7,5), 1);
});

test("number.lcm 用例1：最小公倍数；含 0 返回 0", () => {
  assert.deepEqual(lcm(4,6), 12);
});

test("number.lcm 用例2：最小公倍数；含 0 返回 0", () => {
  assert.deepEqual(lcm(0,5), 0);
});

test("number.isBetween 用例1：是否落在闭区间 [min,max]", () => {
  assert.deepEqual(isBetween(3,1,5), true);
});

test("number.isBetween 用例2：是否落在闭区间 [min,max]", () => {
  assert.deepEqual(isBetween(6,1,5), false);
});

test("number.toNumberOr 用例1：转数字，失败回退 fallback", () => {
  assert.deepEqual(toNumberOr('3.5'), 3.5);
});

test("number.toNumberOr 用例2：转数字，失败回退 fallback", () => {
  assert.deepEqual(toNumberOr('x', 9), 9);
});

test("number.percentile 用例1：第 p 百分位（p 取 0~100），空数组为 0", () => {
  assert.deepEqual(percentile([1,2,3,4], 50), 2.5);
});

test("number.percentile 用例2：第 p 百分位（p 取 0~100），空数组为 0", () => {
  assert.deepEqual(percentile([1,2,3], 0), 1);
});
