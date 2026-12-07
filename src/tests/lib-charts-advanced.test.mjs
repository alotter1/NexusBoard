import test from "node:test";
import assert from "node:assert/strict";
import { sankeyLink, sankeyTotals, radarPoints, radarGrid, quartiles, boxPlot, outliers, heatColor, heatGrid, calendarHeat, stackOffsets, chartBounds } from "../../js/lib/charts-advanced.js";

test("charts-advanced.sankeyLink 用例1：构造桑基连线数据", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(sankeyLink('a','b',5).width, 5);
});

test("charts-advanced.sankeyTotals 用例1：按节点汇总流量", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(sankeyTotals([{src:'a',dst:'b',value:2}]).a, 2);
});

test("charts-advanced.radarPoints 用例1：雷达图顶点坐标", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(radarPoints([100,100],0,0,10).length, 2);
});

test("charts-advanced.radarGrid 用例1：雷达图网格环", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(radarGrid(4,0,0,100), [25,50,75,100]);
});

test("charts-advanced.quartiles 用例1：计算四分位数", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(quartiles([1,2,3,4,5]), [2,3,4]);
});

test("charts-advanced.boxPlot 用例1：箱线图几何", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(boxPlot([1,2,3,4,5]).median, 3);
});

test("charts-advanced.outliers 用例1：箱线异常值", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(outliers([1,2,3,4,100]).includes(100), true);
});

test("charts-advanced.heatColor 用例1：热力图颜色强度（0~1）", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(heatColor(5, 10), 0.5);
});

test("charts-advanced.heatGrid 用例1：构造热力网格坐标", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(heatGrid([1,2,3], 2)[2].y, 1);
});

test("charts-advanced.calendarHeat 用例1：日历热力图排布", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(calendarHeat([1],2)[0].day, 0);
});

test("charts-advanced.stackOffsets 用例1：堆叠图偏移量", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(stackOffsets([[1,2],[3,4]])[1], [1,2]);
});

test("charts-advanced.chartBounds 用例1：点集边界框", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(chartBounds([{x:1,y:2},{x:3,y:4}]).maxX, 3);
});
