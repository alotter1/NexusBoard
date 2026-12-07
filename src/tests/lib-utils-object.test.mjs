import test from "node:test";
import assert from "node:assert/strict";
import { pick, omit, get, set, isEmpty, merge, has, entries, invert, defaults } from "../utils/object.js";

test("object.pick 用例1：只保留指定键", () => {
  assert.deepEqual(pick({a:1,b:2,c:3}, ['a','c']), {'a':1,'c':3});
});

test("object.pick 用例2：只保留指定键", () => {
  assert.deepEqual(pick({}, ['x']), {});
});

test("object.omit 用例1：排除指定键", () => {
  assert.deepEqual(omit({a:1,b:2}, ['a']), {'b':2});
});

test("object.omit 用例2：排除指定键", () => {
  assert.deepEqual(omit({}, ['a']), {});
});

test("object.get 用例1：按点路径读取嵌套值", () => {
  assert.deepEqual(get({a:{b:2}}, 'a.b'), 2);
});

test("object.get 用例2：按点路径读取嵌套值", () => {
  assert.deepEqual(get({a:1}, 'x.y', 'NA'), 'NA');
});

test("object.set 用例1：按点路径写入嵌套值（不改原对象）", () => {
  assert.deepEqual(set({}, 'a.b', 2), {'a':{'b':2}});
});

test("object.set 用例2：按点路径写入嵌套值（不改原对象）", () => {
  assert.deepEqual(set({x:1}, 'y', 3), {'x':1,'y':3});
});

test("object.isEmpty 用例1：对象/数组/字符串是否为空", () => {
  assert.deepEqual(isEmpty({}), true);
});

test("object.isEmpty 用例2：对象/数组/字符串是否为空", () => {
  assert.deepEqual(isEmpty({a:1}), false);
});

test("object.merge 用例1：浅合并两个对象，b 覆盖 a", () => {
  assert.deepEqual(merge({a:1}, {b:2}), {'a':1,'b':2});
});

test("object.merge 用例2：浅合并两个对象，b 覆盖 a", () => {
  assert.deepEqual(merge({a:1}, {a:2}), {'a':2});
});

test("object.has 用例1：是否自有该键", () => {
  assert.deepEqual(has({a:1}, 'a'), true);
});

test("object.has 用例2：是否自有该键", () => {
  assert.deepEqual(has({}, 'a'), false);
});

test("object.entries 用例1：返回键值对数组", () => {
  assert.deepEqual(entries({a:1,b:2}), [['a',1],['b',2]]);
});

test("object.entries 用例2：返回键值对数组", () => {
  assert.deepEqual(entries({}), []);
});

test("object.invert 用例1：交换键值", () => {
  assert.deepEqual(invert({a:'x',b:'y'}), {'x':'a','y':'b'});
});

test("object.invert 用例2：交换键值", () => {
  assert.deepEqual(invert({}), {});
});

test("object.defaults 用例1：为缺失键补默认值", () => {
  assert.deepEqual(defaults({a:1}, {a:9,b:2}), {'a':1,'b':2});
});

test("object.defaults 用例2：为缺失键补默认值", () => {
  assert.deepEqual(defaults({}, {x:1}), {'x':1});
});
