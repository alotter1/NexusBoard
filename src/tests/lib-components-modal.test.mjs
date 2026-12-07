import test from "node:test";
import assert from "node:assert/strict";
import { modalProps, focusFirst, tabOrder, isConfirmDanger, confirmLabels, escCloses, backdropClass, modalSummary, closeOnBackdrop, titleId } from "../components/modal.js";

test("modal.modalProps 用例1：弹窗属性", () => {
  assert.deepEqual(modalProps('X', true).open, true);
});

test("modal.focusFirst 用例1：首个可聚焦字段", () => {
  assert.deepEqual(focusFirst(['a','b']), 'a');
});

test("modal.tabOrder 用例1：Tab 顺序", () => {
  assert.deepEqual(tabOrder(['a','b']), ['a','b']);
});

test("modal.isConfirmDanger 用例1：是否危险确认弹窗", () => {
  assert.deepEqual(isConfirmDanger('danger'), true);
});

test("modal.confirmLabels 用例1：确认取消按钮文案", () => {
  assert.deepEqual(confirmLabels('danger').confirm, '删除');
});

test("modal.escCloses 用例1：Esc 是否关闭", () => {
  assert.deepEqual(escCloses({}), true);
});

test("modal.escCloses 用例2：Esc 是否关闭", () => {
  assert.deepEqual(escCloses({escToClose:false}), false);
});

test("modal.backdropClass 用例1：遮罩类名", () => {
  assert.deepEqual(backdropClass(true), 'modal-backdrop open');
});

test("modal.modalSummary 用例1：弹窗摘要", () => {
  assert.deepEqual(modalSummary({title:'A',open:true}).open, true);
});

test("modal.closeOnBackdrop 用例1：点遮罩是否关闭", () => {
  assert.deepEqual(closeOnBackdrop({closeOnBackdrop:true}), true);
});

test("modal.titleId 用例1：标题元素 id", () => {
  assert.deepEqual(titleId({id:'x'}), 'modal-title-x');
});
