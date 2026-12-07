import test from "node:test";
import assert from "node:assert/strict";
import { boardLayout, visibleColumns, taskCounts, dropIndicator, columnScroll, compactMode, groupByPriority, kanbanSummary, filterTasks, emptyColumnHint } from "../components/kanban.js";

test("kanban.boardLayout 用例1：看板列布局", () => {
  assert.deepEqual(boardLayout([{id:'c1'}])[0].index, 0);
});

test("kanban.visibleColumns 用例1：可见列", () => {
  assert.deepEqual(visibleColumns([{id:'c1'},{id:'c2'}], c=>c.id==='c1').length, 1);
});

test("kanban.taskCounts 用例1：各列任务数", () => {
  assert.deepEqual(taskCounts([{id:'c1'}],[{columnId:'c1'}]).c1, 1);
});

test("kanban.dropIndicator 用例1：放置指示状态", () => {
  assert.deepEqual(dropIndicator('c1', true).visible, true);
});

test("kanban.columnScroll 用例1：列滚动状态", () => {
  assert.deepEqual(columnScroll({id:'c1'}, 20).scrollable, true);
});

test("kanban.compactMode 用例1：是否紧凑模式", () => {
  assert.deepEqual(compactMode(30), true);
});

test("kanban.groupByPriority 用例1：按优先级分组", () => {
  assert.deepEqual(groupByPriority([{priority:'high'}]).high.length, 1);
});

test("kanban.kanbanSummary 用例1：看板摘要", () => {
  assert.deepEqual(kanbanSummary([{}],[1,2]).tasks, 2);
});

test("kanban.filterTasks 用例1：取列任务", () => {
  assert.deepEqual(filterTasks([{columnId:'c1'}],'c1').length, 1);
});

test("kanban.emptyColumnHint 用例1：空列提示", () => {
  assert.deepEqual(emptyColumnHint({name:'待办'}), '待办为空');
});
