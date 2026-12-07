import test from "node:test";
import assert from "node:assert/strict";
import { kpiCard, chartCard, layoutCols, statCards, visibleCharts, sectionTitle, drillTarget, isEmptyDashboard, refreshKey, gridClass } from "../components/dashboardView.js";

test("dashboardView.kpiCard 用例1：统计卡数据", () => {
  assert.deepEqual(kpiCard('任务数', 10).display, '10');
});

test("dashboardView.chartCard 用例1：图表卡状态", () => {
  assert.deepEqual(chartCard('燃尽', false).empty, true);
});

test("dashboardView.layoutCols 用例1：布局列数（响应式）", () => {
  assert.deepEqual(layoutCols(5), 3);
});

test("dashboardView.layoutCols 用例2：布局列数（响应式）", () => {
  assert.deepEqual(layoutCols(0), 1);
});

test("dashboardView.statCards 用例1：生成统计卡集合", () => {
  assert.deepEqual(statCards([{done:true}]).length, 3);
});

test("dashboardView.visibleCharts 用例1：减少动效时的图表状态", () => {
  assert.deepEqual(visibleCharts([{id:'c1'}], true)[0].animate, false);
});

test("dashboardView.sectionTitle 用例1：区块标题", () => {
  assert.deepEqual(sectionTitle('项目'), '项目概览');
});

test("dashboardView.drillTarget 用例1：下钻目标（卡片 → 任务集）", () => {
  assert.deepEqual(drillTarget({taskIds:['t1']}), ['t1']);
});

test("dashboardView.isEmptyDashboard 用例1：仪表盘是否空", () => {
  assert.deepEqual(isEmptyDashboard([]), true);
});

test("dashboardView.refreshKey 用例1：仪表盘刷新键（数据指纹）", () => {
  assert.deepEqual(refreshKey([{done:true}]), '1:1');
});

test("dashboardView.gridClass 用例1：网格类名", () => {
  assert.deepEqual(gridClass(2), 'dash-grid-2');
});
