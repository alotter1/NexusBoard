import test from "node:test";
import assert from "node:assert/strict";
import { classNames, styleString, escapeAttr, dataAttrs, camelToStyle, parseClassList, hasClass, toggleClass } from "../utils/dom.js";

test("dom.classNames 用例1：拼接 class 名，过滤假值", () => {
  assert.deepEqual(classNames('a', false, 'b', null, 'c'), 'a b c');
});

test("dom.classNames 用例2：拼接 class 名，过滤假值", () => {
  assert.deepEqual(classNames(), '');
});

test("dom.styleString 用例1：样式对象转内联 style 字符串", () => {
  assert.deepEqual(styleString({color:'red',display:null}), 'color:red');
});

test("dom.styleString 用例2：样式对象转内联 style 字符串", () => {
  assert.deepEqual(styleString({}), '');
});

test("dom.escapeAttr 用例1：转义 HTML 属性值", () => {
  assert.deepEqual(escapeAttr('a"b'), 'a&quot;b');
});

test("dom.escapeAttr 用例2：转义 HTML 属性值", () => {
  assert.deepEqual(escapeAttr('<x>'), '&lt;x&gt;');
});

test("dom.dataAttrs 用例1：对象转 data-* 属性字符串", () => {
  assert.deepEqual(dataAttrs({id:1}), 'data-id="1"');
});

test("dom.dataAttrs 用例2：对象转 data-* 属性字符串", () => {
  assert.deepEqual(dataAttrs({}), '');
});

test("dom.camelToStyle 用例1：camelCase 转 kebab-case 样式名", () => {
  assert.deepEqual(camelToStyle('backgroundColor'), 'background-color');
});

test("dom.camelToStyle 用例2：camelCase 转 kebab-case 样式名", () => {
  assert.deepEqual(camelToStyle('color'), 'color');
});

test("dom.parseClassList 用例1：解析 class 字符串为去重数组", () => {
  assert.deepEqual(parseClassList('a b a  c'), ['a','b','c']);
});

test("dom.parseClassList 用例2：解析 class 字符串为去重数组", () => {
  assert.deepEqual(parseClassList(''), []);
});

test("dom.hasClass 用例1：class 字符串是否含某类", () => {
  assert.deepEqual(hasClass('a b', 'b'), true);
});

test("dom.hasClass 用例2：class 字符串是否含某类", () => {
  assert.deepEqual(hasClass('a b', 'c'), false);
});

test("dom.toggleClass 用例1：在 class 字符串中切换某类", () => {
  assert.deepEqual(toggleClass('a b', 'b'), 'a');
});

test("dom.toggleClass 用例2：在 class 字符串中切换某类", () => {
  assert.deepEqual(toggleClass('a', 'b'), 'a b');
});
