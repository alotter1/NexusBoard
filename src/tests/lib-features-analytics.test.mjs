import test from "node:test";
import assert from "node:assert/strict";
import { mean, median, movingAverage, percentile, stdDev, trendSlope, outlierRatio, histogram, sum, rate } from "../features/analytics.js";

test("analytics.mean 用例1：平均值，空数组为 0", () => {
  assert.deepEqual(mean([2,4,6]), 4);
});

test("analytics.mean 用例2：平均值，空数组为 0", () => {
  assert.deepEqual(mean([]), 0);
});

test("analytics.median 用例1：中位数", () => {
  assert.deepEqual(median([1,2,3]), 2);
});

test("analytics.movingAverage 用例1：滑动平均序列", () => {
  assert.deepEqual(movingAverage([1,2,3,4], 2), [1,1.5,2.5,3.5]);
});

test("analytics.percentile 用例1：第 p 百分位", () => {
  assert.deepEqual(percentile([1,2,3,4], 50), 2.5);
});

test("analytics.stdDev 用例1：总体标准差", () => {
  assert.deepEqual(stdDev([2,4,4,4,5,5,7,9]), 2);
});

test("analytics.trendSlope 用例1：最小二乘斜率", () => {
  assert.deepEqual(trendSlope([1,2,3,4]), 1);
});

test("analytics.outlierRatio 用例1：IQR 异常值占比", () => {
  assert.deepEqual(outlierRatio([1,2,3,4,100]) > 0, true);
});

test("analytics.histogram 用例1：等宽直方图计数", () => {
  assert.deepEqual(histogram([1,2,3,4], 2), [2,2]);
});

test("analytics.sum 用例1：求和", () => {
  assert.deepEqual(sum([1,2,3]), 6);
});

test("analytics.rate 用例1：完成率", () => {
  assert.deepEqual(rate(1, 4), 0.25);
});

test("analytics.rate 用例2：完成率", () => {
  assert.deepEqual(rate(1, 0), 0);
});
