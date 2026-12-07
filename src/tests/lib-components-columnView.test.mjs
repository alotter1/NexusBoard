import test from "node:test";
import assert from "node:assert/strict";
import { columnProps, withCount, wipState, isDone, dragTargetClass, headerLabel, emptyHint, sortTasks, canDrop, columnSummary } from "../components/columnView.js";

test("columnView.columnProps 用例1：列视图属性", () => {
  assert.deepEqual(columnProps({id:'c1',name:'待办'}).name, '待办');
});

test("columnView.withCount 用例1：附任务数", () => {
  assert.deepEqual(withCount({id:'c1'},[{columnId:'c1'}]).count, 1);
});

test("columnView.wipState 用例1：WIP 状态", () => {
  assert.deepEqual(wipState({id:'c1',wip:1},[{columnId:'c1'},{}]).over, false);
});

test("columnView.isDone 用例1：是否完成列", () => {
  assert.deepEqual(isDone({name:'已完成'}), true);
});

test("columnView.dragTargetClass 用例1：拖拽目标类名", () => {
  assert.deepEqual(dragTargetClass({}, true), 'column-drop-target');
});

test("columnView.headerLabel 用例1：列头显示文本", () => {
  assert.deepEqual(headerLabel({name:'待办',wip:3,tasks:[1,2]}).includes('2/3'), true);
});

test("columnView.emptyHint 用例1：空列提示", () => {
  assert.deepEqual(emptyHint({name:'待办'}), '待办暂无任务');
});

test("columnView.sortTasks 用例1：按 order 排序列内任务", () => {
  assert.deepEqual(sortTasks([{order:2},{order:1}]).map(t=>t.order), [1,2]);
});

test("columnView.canDrop 用例1：是否允许放入", () => {
  assert.deepEqual(canDrop({}, {}), true);
});

test("columnView.columnSummary 用例1：列视图摘要", () => {
  assert.deepEqual(columnSummary({id:'c1',name:'A'},[{columnId:'c1',done:true}]).done, 1);
});
