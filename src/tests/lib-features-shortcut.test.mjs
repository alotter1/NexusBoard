import test from "node:test";
import assert from "node:assert/strict";
import { normalizeKey, parseCombo, makeShortcut, findAction, register, unregister, conflicts, defaults, describeShortcut, isModifier } from "../features/shortcut.js";

test("shortcut.normalizeKey 用例1：规范化快捷键名", () => {
  assert.deepEqual(normalizeKey('Ctrl+Z'), 'ctrl+z');
});

test("shortcut.parseCombo 用例1：解析组合键为有序数组", () => {
  assert.deepEqual(parseCombo('Ctrl+Shift+Z'), ['ctrl','shift','z']);
});

test("shortcut.makeShortcut 用例1：构造快捷键映射项", () => {
  assert.deepEqual(makeShortcut('N','new').combo, 'n');
});

test("shortcut.findAction 用例1：查快捷键对应动作", () => {
  assert.deepEqual(findAction([{combo:'n',action:'new'}],'N'), 'new');
});

test("shortcut.register 用例1：注册快捷键（去重复）", () => {
  assert.deepEqual(register([], 'n', 'new').length, 1);
});

test("shortcut.unregister 用例1：注销快捷键", () => {
  assert.deepEqual(unregister([{combo:'n'}],'n').length, 0);
});

test("shortcut.conflicts 用例1：检测组合键冲突", () => {
  assert.deepEqual(conflicts([{combo:'n',action:'new'}],'N'), true);
});

test("shortcut.conflicts 用例2：检测组合键冲突", () => {
  assert.deepEqual(conflicts([],'N'), false);
});

test("shortcut.defaults 用例1：默认快捷键", () => {
  assert.deepEqual(defaults().length, 3);
});

test("shortcut.describeShortcut 用例1：快捷键描述", () => {
  assert.deepEqual(describeShortcut({combo:'n',action:'new'}), 'n → new');
});

test("shortcut.isModifier 用例1：是否修饰键", () => {
  assert.deepEqual(isModifier('Ctrl'), true);
});

test("shortcut.isModifier 用例2：是否修饰键", () => {
  assert.deepEqual(isModifier('a'), false);
});
