import test from "node:test";
import assert from "node:assert/strict";
import { makeLabel, addLabel, removeLabel, toggleLabel, allLabels, labelFrequency, tasksWithLabel, normalizeColor, sortByFrequency, renameLabel } from "../features/label.js";

test("label.makeLabel 用例1：构造标签", () => {
  assert.deepEqual(makeLabel('急').name, '急');
});

test("label.addLabel 用例1：给任务加标签", () => {
  assert.deepEqual(addLabel({}, 'a').tags, ['a']);
});

test("label.addLabel 用例2：给任务加标签", () => {
  assert.deepEqual(addLabel({tags:['a']},'a').tags.length, 1);
});

test("label.removeLabel 用例1：移除任务标签", () => {
  assert.deepEqual(removeLabel({tags:['a','b']},'a').tags, ['b']);
});

test("label.toggleLabel 用例1：切换标签", () => {
  assert.deepEqual(toggleLabel({tags:['a']},'a').tags, []);
});

test("label.allLabels 用例1：收集所有标签", () => {
  assert.deepEqual(allLabels([{tags:['a','b']},{tags:['b']}]).length, 2);
});

test("label.labelFrequency 用例1：标签频次", () => {
  assert.deepEqual(labelFrequency([{tags:['a','a']}]).a, 2);
});

test("label.tasksWithLabel 用例1：含某标签的任务", () => {
  assert.deepEqual(tasksWithLabel([{tags:['a']}],'a').length, 1);
});

test("label.normalizeColor 用例1：规范化颜色", () => {
  assert.deepEqual(normalizeColor('#fff'), '#888888');
});

test("label.normalizeColor 用例2：规范化颜色", () => {
  assert.deepEqual(normalizeColor('#123456'), '#123456');
});

test("label.sortByFrequency 用例1：按使用频次排标签", () => {
  assert.deepEqual(sortByFrequency([{tags:['a','b','b']}]), ['b','a']);
});

test("label.renameLabel 用例1：批量重命名标签", () => {
  assert.deepEqual(renameLabel([{tags:['a']}],'a','b')[0].tags, ['b']);
});
