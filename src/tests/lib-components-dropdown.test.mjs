import test from "node:test";
import assert from "node:assert/strict";
import { normalizeOptions, findOption, selectedLabel, filterOptions, isOpen, toggleOpen, activeIndex, groupOptions, dropdownValue, isEmptyOptions } from "../components/dropdown.js";

test("dropdown.normalizeOptions 用例1：规范化选项", () => {
  assert.deepEqual(normalizeOptions(['a'])[0].value, 'a');
});

test("dropdown.findOption 用例1：按值查找选项", () => {
  assert.deepEqual(findOption(['a'],'a').label, 'a');
});

test("dropdown.selectedLabel 用例1：选中项显示文本", () => {
  assert.deepEqual(selectedLabel([{value:'a',label:'甲'}],'a'), '甲');
});

test("dropdown.filterOptions 用例1：按关键词过滤选项", () => {
  assert.deepEqual(filterOptions(['apple','banana'],'app').length, 1);
});

test("dropdown.isOpen 用例1：下拉是否展开", () => {
  assert.deepEqual(isOpen({open:true}), true);
});

test("dropdown.toggleOpen 用例1：切换展开状态", () => {
  assert.deepEqual(toggleOpen({open:false}).open, true);
});

test("dropdown.activeIndex 用例1：移动高亮项索引", () => {
  assert.deepEqual(activeIndex([1,2,3], 0, -1), 2);
});

test("dropdown.groupOptions 用例1：分组选项", () => {
  assert.deepEqual(groupOptions(['a','b'], o=>o.value.length).hasOwnProperty('1'), true);
});

test("dropdown.dropdownValue 用例1：当前值", () => {
  assert.deepEqual(dropdownValue({value:'a'}), 'a');
});

test("dropdown.isEmptyOptions 用例1：选项是否为空", () => {
  assert.deepEqual(isEmptyOptions([]), true);
});
