import test from "node:test";
import assert from "node:assert/strict";
import { makeColumn, renameColumn, setWip, isOverWip, columnTasks, reorderTasks, nextColumn, columnSummary, isDoneColumn, normalizeColumns } from "../features/column.js";

test("column.makeColumn 用例1：构造列", () => {
  assert.deepEqual(makeColumn('待办').name, '待办');
});

test("column.renameColumn 用例1：重命名列", () => {
  assert.deepEqual(renameColumn({id:'c1'},'新名').name, '新名');
});

test("column.setWip 用例1：设置 WIP 上限", () => {
  assert.deepEqual(setWip({}, 3).wip, 3);
});

test("column.setWip 用例2：设置 WIP 上限", () => {
  assert.deepEqual(setWip({}, 0).wip, null);
});

test("column.isOverWip 用例1：列是否超 WIP", () => {
  assert.deepEqual(isOverWip({id:'c1',wip:1},[{columnId:'c1'},{columnId:'c1'}]), true);
});

test("column.columnTasks 用例1：取列内任务", () => {
  assert.deepEqual(columnTasks({id:'c1'},[{columnId:'c1'}]).length, 1);
});

test("column.reorderTasks 用例1：按 id 顺序重排任务", () => {
  assert.deepEqual(reorderTasks([{id:'a'},{id:'b'}],['b']).map(t=>t.id), ['b']);
});

test("column.nextColumn 用例1：取下一列", () => {
  assert.deepEqual(nextColumn([{id:'a'},{id:'b'}],'a').id, 'b');
});

test("column.columnSummary 用例1：列摘要", () => {
  assert.deepEqual(columnSummary({id:'c1',name:'A'},[{columnId:'c1',done:true}]).done, 1);
});

test("column.isDoneColumn 用例1：是否完成列", () => {
  assert.deepEqual(isDoneColumn({name:'已完成'}), true);
});

test("column.isDoneColumn 用例2：是否完成列", () => {
  assert.deepEqual(isDoneColumn({name:'待办'}), false);
});

test("column.normalizeColumns 用例1：补全列默认字段", () => {
  assert.deepEqual(normalizeColumns([{id:'c1'}])[0].wip, null);
});
