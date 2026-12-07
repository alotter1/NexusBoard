/**
 * lib-ext-workflow-graph.test — workflow-graph 扩展能力的回归单测
 * 由 scripts/gen-lib-ext.mjs 生成；解构导出以兼容函数作为值传递的用例。
 */
import test from "node:test";
import assert from "node:assert/strict";
import * as ns from "../../js/lib/workflow-graph.js";

const { makeNode, makeEdge, addNode, removeNode, gridLayout, layerLayout, edgePath, validateWorkflow, hasCycle, nodeById, moveNode, graphSummary, neighbors, nodeCount, edgeCount, outDegree, inDegree, sources, sinks, isDag, reachable, graphDensity, cloneGraph } = ns;

test("workflow-graph.nodeCount：统计节点数", () => {
  assert.deepEqual(nodeCount([{id:"a"}]), 1);
});

test("workflow-graph.nodeCount：统计节点数", () => {
  assert.deepEqual(nodeCount(null), 0);
});

test("workflow-graph.edgeCount：统计边数", () => {
  assert.deepEqual(edgeCount([1,2]), 2);
});

test("workflow-graph.edgeCount：统计边数", () => {
  assert.deepEqual(edgeCount(null), 0);
});

test("workflow-graph.outDegree：节点出度", () => {
  assert.deepEqual(outDegree([{from:"a",to:"b"}], "a"), 1);
});

test("workflow-graph.outDegree：节点出度", () => {
  assert.deepEqual(outDegree([], "a"), 0);
});

test("workflow-graph.inDegree：节点入度", () => {
  assert.deepEqual(inDegree([{from:"a",to:"b"}], "b"), 1);
});

test("workflow-graph.inDegree：节点入度", () => {
  assert.deepEqual(inDegree([], "b"), 0);
});

test("workflow-graph.sources：找没有入边的起点", () => {
  assert.deepEqual(sources([{id:"a"},{id:"b"}], [{from:"a",to:"b"}]), ["a"]);
});

test("workflow-graph.sources：找没有入边的起点", () => {
  assert.deepEqual(sources([], []), []);
});

test("workflow-graph.sinks：找没有出边的终点", () => {
  assert.deepEqual(sinks([{id:"a"},{id:"b"}], [{from:"a",to:"b"}]), ["b"]);
});

test("workflow-graph.sinks：找没有出边的终点", () => {
  assert.deepEqual(sinks([], []), []);
});

test("workflow-graph.isDag：是否为有向无环图", () => {
  assert.deepEqual(isDag([], []), true);
});

test("workflow-graph.isDag：是否为有向无环图", () => {
  assert.deepEqual(isDag([{id:"a"}], []), true);
});

test("workflow-graph.reachable：从某点可直接到达的节点", () => {
  assert.deepEqual(reachable([{from:"a",to:"b"},{from:"a",to:"c"}], "a"), ["b","c"]);
});

test("workflow-graph.reachable：从某点可直接到达的节点", () => {
  assert.deepEqual(reachable([], "a"), []);
});

test("workflow-graph.graphDensity：边数 / 最大可能边数", () => {
  assert.deepEqual(graphDensity([{id:"a"},{id:"b"}], [{from:"a",to:"b"}]), 0.5);
});

test("workflow-graph.graphDensity：边数 / 最大可能边数", () => {
  assert.deepEqual(graphDensity([], []), 0);
});

test("workflow-graph.cloneGraph：浅拷贝图结构", () => {
  assert.deepEqual(cloneGraph([{id:"a"}], []).nodes.length, 1);
});

test("workflow-graph.cloneGraph：浅拷贝图结构", () => {
  assert.deepEqual(cloneGraph([], []).edges.length, 0);
});
