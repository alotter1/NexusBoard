import test from "node:test";
import assert from "node:assert/strict";
import { makeBoard, boardColumns, addColumn, removeColumn, moveTask, tasksInColumn, wipCheck, boardStats, reorderColumns, boardHealth } from "../features/board.js";

test("board.makeBoard 用例1：构造看板", () => {
  assert.deepEqual(makeBoard({name:'X'}).name, 'X');
});

test("board.boardColumns 用例1：取看板列", () => {
  assert.deepEqual(boardColumns({columns:[1]}).length, 1);
});

test("board.addColumn 用例1：加列", () => {
  assert.deepEqual(addColumn({columns:[]}, {id:'c1'}).columns.length, 1);
});

test("board.removeColumn 用例1：删列", () => {
  assert.deepEqual(removeColumn({columns:[{id:'c1'}]},'c1').columns.length, 0);
});

test("board.moveTask 用例1：移动任务到列", () => {
  assert.deepEqual(moveTask([{id:'t1'}],'t1','c2')[0].columnId, 'c2');
});

test("board.tasksInColumn 用例1：取某列任务", () => {
  assert.deepEqual(tasksInColumn([{columnId:'c1'}],'c1').length, 1);
});

test("board.wipCheck 用例1：WIP 上限检查", () => {
  assert.deepEqual(wipCheck([{columnId:'c1'},{columnId:'c1'}],{id:'c1',wip:1}).over, true);
});

test("board.boardStats 用例1：看板统计", () => {
  assert.deepEqual(boardStats([{done:true}],[]).done, 1);
});

test("board.reorderColumns 用例1：按给定顺序重排列", () => {
  assert.deepEqual(reorderColumns({columns:[{id:'a'},{id:'b'}]},['b','a']).columns[0].id, 'b');
});

test("board.boardHealth 用例1：看板健康度（无空列比例）", () => {
  assert.deepEqual(boardHealth([{columnId:'c1'}],[{id:'c1'},{id:'c2'}]), 0.5);
});
