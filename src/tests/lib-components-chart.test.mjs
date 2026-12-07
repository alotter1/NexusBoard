import test from "node:test";
import assert from "node:assert/strict";
import { scaleLinear, normalizeSeries, barWidths, pieAngles, stackValues, chartSummary, tickValues, smoothPath, colorAt, isEmptySeries } from "../components/chart.js";

test("chart.scaleLinear 用例1：线性映射", () => {
  assert.deepEqual(scaleLinear(5,0,10,0,100), 50);
});

test("chart.normalizeSeries 用例1：归一化到 0~1", () => {
  assert.deepEqual(normalizeSeries([1,2,3]), [0,0.5,1]);
});

test("chart.barWidths 用例1：柱状图宽度", () => {
  assert.deepEqual(barWidths([1,2], 10).length, 2);
});

test("chart.pieAngles 用例1：饼图角度（弧度）", () => {
  assert.deepEqual(pieAngles([1,1]).length, 2);
});

test("chart.stackValues 用例1：堆叠序列求和", () => {
  assert.deepEqual(stackValues([[1,2],[3,4]]), [4,6]);
});

test("chart.chartSummary 用例1：图表数据摘要", () => {
  assert.deepEqual(chartSummary([2,4]).avg, 3);
});

test("chart.tickValues 用例1：坐标轴刻度", () => {
  assert.deepEqual(tickValues(0, 10, 2), [0,5,10]);
});

test("chart.smoothPath 用例1：折线路径字符串", () => {
  assert.deepEqual(smoothPath([{x:0,y:0},{x:1,y:1}]), 'M0,0 L1,1');
});

test("chart.colorAt 用例1：按序号取色（循环）", () => {
  assert.deepEqual(colorAt(0), '#e74c3c');
});

test("chart.colorAt 用例2：按序号取色（循环）", () => {
  assert.deepEqual(colorAt(4), '#e74c3c');
});

test("chart.isEmptySeries 用例1：是否空序列", () => {
  assert.deepEqual(isEmptySeries([]), true);
});
