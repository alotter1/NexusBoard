import test from "node:test";
import assert from "node:assert/strict";
import { createBackup, validateBackup, backupName, listBackups, pruneBackups, isRecent, totalSize, restoreData, backupSummary, newestBackup } from "../features/backup.js";

test("backup.createBackup 用例1：生成备份对象", () => {
  assert.deepEqual(createBackup({a:1}).size > 0, true);
});

test("backup.validateBackup 用例1：校验备份结构", () => {
  assert.deepEqual(validateBackup({}), '缺少数据');
});

test("backup.validateBackup 用例2：校验备份结构", () => {
  assert.deepEqual(validateBackup({data:{}}), null);
});

test("backup.backupName 用例1：备份文件名", () => {
  assert.deepEqual(backupName({createdAt:'2026-01-01T00:00:00Z'}), 'nexusboard-backup-2026-01-01.json');
});

test("backup.listBackups 用例1：取最近 n 份备份", () => {
  assert.deepEqual(listBackups([{id:1},{id:2}], 1).length, 1);
});

test("backup.pruneBackups 用例1：只保留最近 keep 份", () => {
  assert.deepEqual(pruneBackups([1,2,3], 2), [2,3]);
});

test("backup.isRecent 用例1：备份是否晚于某时间", () => {
  assert.deepEqual(isRecent({createdAt:'2026-01-02'},'2026-01-01'), true);
});

test("backup.totalSize 用例1：备份总字节", () => {
  assert.deepEqual(totalSize([{size:10}]), 10);
});

test("backup.restoreData 用例1：从备份取数据", () => {
  assert.deepEqual(restoreData({data:{a:1}}).a, 1);
});

test("backup.backupSummary 用例1：备份摘要", () => {
  assert.deepEqual(backupSummary([{size:5}]).bytes, 5);
});

test("backup.newestBackup 用例1：最新备份", () => {
  assert.deepEqual(newestBackup([{id:1}]).id, 1);
});
