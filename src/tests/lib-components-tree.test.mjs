import test from "node:test";
import assert from "node:assert/strict";
import { makeNode, findNode, depth, countNodes, flatten, hasChild, addChild, removeNode, leafNodes, treeSummary } from "../components/tree.js";

test("tree.makeNode 用例1：构造树节点", () => {
  assert.deepEqual(makeNode('a').children, []);
});

test("tree.findNode 用例1：按 id 查找节点", () => {
  assert.deepEqual(findNode([{id:'a',children:[{id:'b'}]}],'b').id, 'b');
});

test("tree.depth 用例1：树最大深度", () => {
  assert.deepEqual(depth([{id:'a',children:[{id:'b'}]}]), 2);
});

test("tree.countNodes 用例1：节点总数", () => {
  assert.deepEqual(countNodes([{id:'a',children:[{id:'b'}]}]), 2);
});

test("tree.flatten 用例1：展平为带层级的列表", () => {
  assert.deepEqual(flatten([{id:'a',children:[{id:'b'}]}])[1].level, 1);
});

test("tree.hasChild 用例1：是否含某子节点", () => {
  assert.deepEqual(hasChild({children:[{id:'b'}]},'b'), true);
});

test("tree.addChild 用例1：给父节点加子节点", () => {
  assert.deepEqual(addChild([{id:'a'}],'a',{id:'b'})[0].children.length, 1);
});

test("tree.removeNode 用例1：删除节点及其子树", () => {
  assert.deepEqual(removeNode([{id:'a',children:[{id:'b'}]}],'b')[0].children.length, 0);
});

test("tree.leafNodes 用例1：所有叶子节点", () => {
  assert.deepEqual(leafNodes([{id:'a',children:[{id:'b'}]}]).map(n=>n.id), ['b']);
});

test("tree.treeSummary 用例1：树摘要", () => {
  assert.deepEqual(treeSummary([{id:'a'}]).total, 1);
});
