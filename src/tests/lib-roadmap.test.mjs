import test from "node:test";
import assert from "node:assert/strict";
import { makeItem, addItem, sortByStart, groupByProject, overlaps, timelineRange, daysBetween, progressAt, activeItems, statusOf, laneAssign, milestoneMarkers, roadmapSummary } from "../../js/lib/roadmap.js";

test("roadmap.makeItem 用例1：构造路线图条目", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(makeItem('a','2026-01-01','2026-01-10').id, 'a');
});

test("roadmap.addItem 用例1：添加条目", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(addItem([], {id:'a'}).length, 1);
});

test("roadmap.sortByStart 用例1：按开始日排序", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(sortByStart([{start:'b'},{start:'a'}]).map(x=>x.start), ['a','b']);
});

test("roadmap.groupByProject 用例1：按项目分组", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(groupByProject([{group:'p1'}]).p1.length, 1);
});

test("roadmap.overlaps 用例1：两条目是否重叠", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(overlaps({start:'1',end:'3'},{start:'2',end:'4'}), true);
});

test("roadmap.timelineRange 用例1：整体时间范围", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(timelineRange([{start:'a',end:'z'}]).end, 'z');
});

test("roadmap.daysBetween 用例1：区间天数", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(daysBetween('2026-01-01','2026-01-05'), 4);
});

test("roadmap.progressAt 用例1：某日的项目进度（线性）", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(progressAt({start:'2026-01-01',end:'2026-01-11'},'2026-01-06'), 50);
});

test("roadmap.activeItems 用例1：当日进行中的条目", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(activeItems([{start:'1',end:'3'}],'2').length, 1);
});

test("roadmap.statusOf 用例1：条目状态", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(statusOf({progress:100},'x'), 'done');
});

test("roadmap.statusOf 用例2：条目状态", () => {
  // 断言第 2 组输入的输出符合预期
  assert.deepEqual(statusOf({start:'2',end:'3'},'1'), 'planned');
});

test("roadmap.laneAssign 用例1：分配显示泳道", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(laneAssign([{start:'1',end:'3'},{start:'2',end:'4'}]).length, 2);
});

test("roadmap.milestoneMarkers 用例1：里程碑标记", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(milestoneMarkers([{id:'m',start:'1',milestone:true}],'2')[0].passed, true);
});

test("roadmap.roadmapSummary 用例1：路线图摘要", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(roadmapSummary([{start:'1',end:'3',group:'p'}],'2').active, 1);
});
