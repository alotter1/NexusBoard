import test from "node:test";
import assert from "node:assert/strict";
import { hashString, shortId, sequentialId, slugId, numericHash, isValidId, prefixOf, suffixNumber } from "../utils/id.js";

test("id.hashString 用例1：FNV-1a 字符串哈希，返回无符号整数", () => {
  assert.deepEqual(typeof hashString('abc'), 'number');
});

test("id.hashString 用例2：FNV-1a 字符串哈希，返回无符号整数", () => {
  assert.deepEqual(hashString('abc') === hashString('abc'), true);
});

test("id.shortId 用例1：基于时间与随机数的短 ID", () => {
  assert.deepEqual(shortId('nb-').startsWith('nb-'), true);
});

test("id.shortId 用例2：基于时间与随机数的短 ID", () => {
  assert.deepEqual(typeof shortId(), 'string');
});

test("id.sequentialId 用例1：按序号生成定宽 ID", () => {
  assert.deepEqual(sequentialId('NB-', 7), 'NB-0007');
});

test("id.sequentialId 用例2：按序号生成定宽 ID", () => {
  assert.deepEqual(sequentialId('T', 12, 2), 'T12');
});

test("id.slugId 用例1：把文本转成可作 ID 的 slug", () => {
  assert.deepEqual(slugId('Hello World'), 'hello-world');
});

test("id.slugId 用例2：把文本转成可作 ID 的 slug", () => {
  assert.deepEqual(slugId('  A  '), 'a');
});

test("id.numericHash 用例1：把字符串哈希映射到 [0,max)", () => {
  assert.deepEqual(numericHash('abc', 10) >= 0 && numericHash('abc',10) < 10, true);
});

test("id.numericHash 用例2：把字符串哈希映射到 [0,max)", () => {
  assert.deepEqual(numericHash('x', 0), 0);
});

test("id.isValidId 用例1：是否为非空字符串 ID", () => {
  assert.deepEqual(isValidId('NB-1'), true);
});

test("id.isValidId 用例2：是否为非空字符串 ID", () => {
  assert.deepEqual(isValidId(''), false);
});

test("id.prefixOf 用例1：取分隔符前缀", () => {
  assert.deepEqual(prefixOf('NB-0012'), 'NB');
});

test("id.prefixOf 用例2：取分隔符前缀", () => {
  assert.deepEqual(prefixOf('plain'), '');
});

test("id.suffixNumber 用例1：取 ID 末尾的数字", () => {
  assert.deepEqual(suffixNumber('NB-0012'), 12);
});

test("id.suffixNumber 用例2：取 ID 末尾的数字", () => {
  assert.deepEqual(suffixNumber('abc'), 0);
});
