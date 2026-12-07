import test from "node:test";
import assert from "node:assert/strict";
import { makeNode, makeEdge, addNode, removeNode, gridLayout, layerLayout, edgePath, validateWorkflow, hasCycle, nodeById, moveNode, graphSummary, neighbors } from "../../js/lib/workflow-graph.js";

test("workflow-graph.makeNode 用例1：构造流程节点", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(makeNode('n1').id, 'n1');
});

test("workflow-graph.makeEdge 用例1：构造流程边", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(makeEdge('a','b').id, 'a->b');
});

test("workflow-graph.addNode 用例1：添加节点（去重）", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(addNode([], {id:'a'}).length, 1);
});

test("workflow-graph.addNode 用例2：添加节点（去重）", () => {
  // 断言第 2 组输入的输出符合预期
  assert.deepEqual(addNode([{id:'a'}],{id:'a'}).length, 1);
});

test("workflow-graph.removeNode 用例1：删除节点及相连边", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(removeNode([{id:'a'}],[{from:'a',to:'b'}],'a').edges.length, 0);
});

test("workflow-graph.gridLayout 用例1：网格自动布局", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(gridLayout([{},{}])[1].x, 120);
});

test("workflow-graph.layerLayout 用例1：按依赖层级布局", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(layerLayout([{id:'a'},{id:'b'}],[{from:'a',to:'b'}]).find(n=>n.id==='b').y, 100);
});

test("workflow-graph.edgePath 用例1：生成贝塞尔连线路径", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(edgePath({x:0,y:0},{x:100,y:100}).includes('C'), true);
});

test("workflow-graph.validateWorkflow 用例1：校验工作流（孤立节点/悬空边）", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(validateWorkflow([{id:'a'}],[]).isolated.length, 1);
});

test("workflow-graph.hasCycle 用例1：工作流是否有环", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(hasCycle([{from:'a',to:'b'},{from:'b',to:'a'}]), true);
});

test("workflow-graph.hasCycle 用例2：工作流是否有环", () => {
  // 断言第 2 组输入的输出符合预期
  assert.deepEqual(hasCycle([{from:'a',to:'b'}]), false);
});

test("workflow-graph.nodeById 用例1：按 id 查节点", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(nodeById([{id:'a'}],'a').id, 'a');
});

test("workflow-graph.moveNode 用例1：移动节点", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(moveNode([{id:'a'}],'a',5,6)[0].x, 5);
});

test("workflow-graph.graphSummary 用例1：工作流摘要", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(graphSummary([{id:'a'}],[]).nodes, 1);
});

test("workflow-graph.neighbors 用例1：节点的邻居", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(neighbors([{from:'a',to:'b'}],'a'), ['b']);
});
