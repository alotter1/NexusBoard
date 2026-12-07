/**
 * lib-ext-charts-advanced.test — charts-advanced 扩展能力的回归单测
 * 由 scripts/gen-lib-ext.mjs 生成；解构导出以兼容函数作为值传递的用例。
 */
import test from "node:test";
import assert from "node:assert/strict";
import * as ns from "../../js/lib/charts-advanced.js";

const { sankeyLink, sankeyTotals, radarPoints, radarGrid, quartiles, boxPlot, outliers, heatColor, heatGrid, calendarHeat, stackOffsets, chartBounds, normalizePoints, polarToCartesian, radarScale, heatScale, binValues, movingAverage, cumulative, seriesRange, axisTicks, legendItems } = ns;

test("charts-advanced.normalizePoints：把一组数值归一到 0～1", () => {
  assert.deepEqual(normalizePoints([0,5,10]), [0,0.5,1]);
});

test("charts-advanced.normalizePoints：把一组数值归一到 0～1", () => {
  assert.deepEqual(normalizePoints([]), []);
});

test("charts-advanced.polarToCartesian：极坐标转直角坐标", () => {
  assert.deepEqual(polarToCartesian(0,0,1,0).x, 1);
});

test("charts-advanced.polarToCartesian：极坐标转直角坐标", () => {
  assert.deepEqual(typeof polarToCartesian(0,0,1,0).y, "number");
});

test("charts-advanced.radarScale：雷达图半径序列", () => {
  assert.deepEqual(radarScale([0,10], 100), [0,100]);
});

test("charts-advanced.radarScale：雷达图半径序列", () => {
  assert.deepEqual(radarScale([], 100), []);
});

test("charts-advanced.heatScale：热力值归一", () => {
  assert.deepEqual(heatScale(5, 10), 0.5);
});

test("charts-advanced.heatScale：热力值归一", () => {
  assert.deepEqual(heatScale(20, 10), 1);
});

test("charts-advanced.binValues：把数值分箱计数", () => {
  assert.deepEqual(binValues([0,1,2], 3), [1,1,1]);
});

test("charts-advanced.binValues：把数值分箱计数", () => {
  assert.deepEqual(binValues([], 3), [0,0,0]);
});

test("charts-advanced.movingAverage：滑动平均", () => {
  assert.deepEqual(movingAverage([1,3], 2), [1,2]);
});

test("charts-advanced.movingAverage：滑动平均", () => {
  assert.deepEqual(movingAverage([], 2), []);
});

test("charts-advanced.cumulative：累积和", () => {
  assert.deepEqual(cumulative([1,2,3]), [1,3,6]);
});

test("charts-advanced.cumulative：累积和", () => {
  assert.deepEqual(cumulative([]), []);
});

test("charts-advanced.seriesRange：序列极值", () => {
  assert.deepEqual(seriesRange([1,5]).max, 5);
});

test("charts-advanced.seriesRange：序列极值", () => {
  assert.deepEqual(seriesRange([]).min, 0);
});

test("charts-advanced.axisTicks：生成坐标轴刻度", () => {
  assert.deepEqual(axisTicks(10, 3), [0,5,10]);
});

test("charts-advanced.axisTicks：生成坐标轴刻度", () => {
  assert.deepEqual(axisTicks(10, 0), []);
});

test("charts-advanced.legendItems：图例条目结构", () => {
  assert.deepEqual(legendItems(["A"])[0].label, "A");
});

test("charts-advanced.legendItems：图例条目结构", () => {
  assert.deepEqual(legendItems([]).length, 0);
});
