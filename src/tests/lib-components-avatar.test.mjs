import test from "node:test";
import assert from "node:assert/strict";
import { initials, colorFor, avatarProps, sizeClass, statusDot, groupAvatars, ariaLabel, contrastColor, normalizeUser, avatarSummary } from "../components/avatar.js";

test("avatar.initials 用例1：取姓名首字作头像", () => {
  assert.deepEqual(initials('张三'), '张');
});

test("avatar.initials 用例2：取姓名首字作头像", () => {
  assert.deepEqual(initials(''), '?');
});

test("avatar.colorFor 用例1：按姓名稳定分配颜色", () => {
  assert.deepEqual(colorFor('张三') === colorFor('张三'), true);
});

test("avatar.avatarProps 用例1：生成头像属性", () => {
  assert.deepEqual(avatarProps({name:'李四'}).label, '李');
});

test("avatar.sizeClass 用例1：尺寸类名", () => {
  assert.deepEqual(sizeClass('lg'), 'avatar-lg');
});

test("avatar.sizeClass 用例2：尺寸类名", () => {
  assert.deepEqual(sizeClass('x'), 'avatar-md');
});

test("avatar.statusDot 用例1：在线状态点", () => {
  assert.deepEqual(statusDot({active:true}), 'online');
});

test("avatar.groupAvatars 用例1：头像组数据（含溢出数）", () => {
  assert.deepEqual(groupAvatars([{name:'a'},{name:'b'},{name:'c'},{name:'d'}], 2).extra, 2);
});

test("avatar.ariaLabel 用例1：头像无障碍标签", () => {
  assert.deepEqual(ariaLabel({name:'张三'}), '张三的头像');
});

test("avatar.contrastColor 用例1：按背景色选前景色", () => {
  assert.deepEqual(contrastColor('#ffffff'), '#000');
});

test("avatar.contrastColor 用例2：按背景色选前景色", () => {
  assert.deepEqual(contrastColor('#000000'), '#fff');
});

test("avatar.normalizeUser 用例1：规范化用户数据", () => {
  assert.deepEqual(normalizeUser({name:'a'}).active, false);
});

test("avatar.avatarSummary 用例1：头像组摘要", () => {
  assert.deepEqual(avatarSummary([{name:'a'}]).count, 1);
});
