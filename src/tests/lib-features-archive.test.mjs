import test from "node:test";
import assert from "node:assert/strict";
import { markArchived, markRestored, isArchived, archivedTasks, activeTasks, archiveSummary, restoreAll, sortByArchiveTime, purgeArchived, archiveCount } from "../features/archive.js";

test("archive.markArchived 用例1：标记任务归档", () => {
  assert.deepEqual(markArchived({id:1}).archived, true);
});

test("archive.markRestored 用例1：标记任务恢复", () => {
  assert.deepEqual(markRestored({archived:true}).archived, false);
});

test("archive.isArchived 用例1：是否已归档", () => {
  assert.deepEqual(isArchived({archived:true}), true);
});

test("archive.archivedTasks 用例1：筛选已归档任务", () => {
  assert.deepEqual(archivedTasks([{archived:true},{archived:false}]).length, 1);
});

test("archive.activeTasks 用例1：筛选未归档任务", () => {
  assert.deepEqual(activeTasks([{archived:true},{archived:false}]).length, 1);
});

test("archive.archiveSummary 用例1：归档统计", () => {
  assert.deepEqual(archiveSummary([{archived:true},{}]).archived, 1);
});

test("archive.restoreAll 用例1：恢复全部归档", () => {
  assert.deepEqual(restoreAll([{archived:true}]).every(t=>!t.archived), true);
});

test("archive.sortByArchiveTime 用例1：按归档时间排序", () => {
  assert.deepEqual(sortByArchiveTime([{archivedAt:'b'},{archivedAt:'a'}]).map(t=>t.archivedAt), ['a','b']);
});

test("archive.purgeArchived 用例1：彻底移除已归档任务", () => {
  assert.deepEqual(purgeArchived([{archived:true},{}]).length, 1);
});

test("archive.archiveCount 用例1：归档数量", () => {
  assert.deepEqual(archiveCount([{archived:true}]), 1);
});
