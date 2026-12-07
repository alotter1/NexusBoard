import test from "node:test";
import assert from "node:assert/strict";
import { makeToast, isDanger, typeClass, autoDismissMs, isExpired, dismiss, maxToasts, iconFor, toastSummary, ariaLive } from "../components/toast.js";

test("toast.makeToast 用例1：构造 Toast", () => {
  assert.deepEqual(makeToast('已保存').type, 'info');
});

test("toast.isDanger 用例1：是否危险 Toast", () => {
  assert.deepEqual(isDanger({type:'error'}), true);
});

test("toast.typeClass 用例1：类型类名", () => {
  assert.deepEqual(typeClass({type:'error'}), 'toast-error');
});

test("toast.autoDismissMs 用例1：自动消失时长", () => {
  assert.deepEqual(autoDismissMs({}), 3000);
});

test("toast.autoDismissMs 用例2：自动消失时长", () => {
  assert.deepEqual(autoDismissMs({persistent:true}), 0);
});

test("toast.isExpired 用例1：是否过期", () => {
  assert.deepEqual(isExpired({createdAt:0}, 5000), true);
});

test("toast.dismiss 用例1：移除一个 Toast", () => {
  assert.deepEqual(dismiss([{id:'t1'}],'t1').length, 0);
});

test("toast.maxToasts 用例1：限制 Toast 数量", () => {
  assert.deepEqual(maxToasts([1,2,3,4], 2), [3,4]);
});

test("toast.iconFor 用例1：类型图标字符", () => {
  assert.deepEqual(iconFor('success'), '✓');
});

test("toast.toastSummary 用例1：Toast 摘要", () => {
  assert.deepEqual(toastSummary([{type:'error'}]).errors, 1);
});

test("toast.ariaLive 用例1：无障碍播报级别", () => {
  assert.deepEqual(ariaLive({type:'error'}), 'assertive');
});
