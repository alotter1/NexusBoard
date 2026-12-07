/**
 * workflow-graph — 工作流可视化：节点布局、连线路由与校验
 *
 * 纯逻辑模块：输入 → 输出，不碰 DOM、不发网络、不写 localStorage。
 * 所有公开函数都可由 node --test 直接调用验证。
 */

/** 构造流程节点
 *
 * @param {*} id id 入参
 * @param {*} x x 入参
 * @param {*} y y 入参
 * @returns {*} 节点对象
 */
export function makeNode(id, x = 0, y = 0) {
  return { id, x, y, type: 'task' };
}

/** 构造流程边
 *
 * @param {*} from from 入参
 * @param {*} to to 入参
 * @returns {*} 边对象
 */
export function makeEdge(from, to) {
  return { id: `${from}->${to}`, from, to };
}

/** 添加节点（去重）
 *
 * @param {*} nodes nodes 入参
 * @param {*} node node 入参
 * @returns {*} 节点数组
 */
export function addNode(nodes, node) {
  return (nodes || []).some((n) => n.id === node.id) ? nodes : [...(nodes || []), node];
}

/** 删除节点及相连边
 *
 * @param {*} nodes nodes 入参
 * @param {*} edges edges 入参
 * @param {*} id id 入参
 * @returns {*} 图对象
 */
export function removeNode(nodes, edges, id) {
  return {
    nodes: (nodes || []).filter((n) => n.id !== id),
    edges: (edges || []).filter((e) => e.from !== id && e.to !== id),
  };
}

/** 网格自动布局
 *
 * @param {*} nodes nodes 入参
 * @param {*} cols cols 入参
 * @param {*} gap gap 入参
 * @returns {*} 节点数组
 */
export function gridLayout(nodes, cols = 4, gap = 120) {
  return (nodes || []).map((n, i) => ({ ...n, x: (i % cols) * gap, y: Math.floor(i / cols) * gap }));
}

/** 按依赖层级布局
 *
 * @param {*} nodes nodes 入参
 * @param {*} edges edges 入参
 * @returns {*} 节点数组
 */
export function layerLayout(nodes, edges) {
  const indeg = Object.fromEntries((nodes || []).map((n) => [n.id, 0]));
  for (const e of edges || []) if (e.to in indeg) indeg[e.to]++;
  const layer = {}, queue = Object.keys(indeg).filter((k) => indeg[k] === 0);
  for (const k of queue) layer[k] = 0;
  while (queue.length) {
    const cur = queue.shift();
    for (const e of (edges || []).filter((x) => x.from === cur)) {
      layer[e.to] = Math.max(layer[e.to] || 0, (layer[cur] || 0) + 1);
      if (--indeg[e.to] === 0) queue.push(e.to);
    }
  }
  return (nodes || []).map((n) => ({ ...n, y: (layer[n.id] || 0) * 100 }));
}

/** 生成贝塞尔连线路径
 *
 * @param {*} a a 入参
 * @param {*} b b 入参
 * @returns {*} SVG 路径
 */
export function edgePath(a, b) {
  const cx = (a.x + b.x) / 2;
  return `M${a.x},${a.y} C${cx},${a.y} ${cx},${b.y} ${b.x},${b.y}`;
}

/** 校验工作流（孤立节点/悬空边）
 *
 * @param {*} nodes nodes 入参
 * @param {*} edges edges 入参
 * @returns {*} 校验结果
 */
export function validateWorkflow(nodes, edges) {
  const ids = new Set((nodes || []).map((n) => n.id));
  const dangling = (edges || []).filter((e) => !ids.has(e.from) || !ids.has(e.to));
  const isolated = (nodes || []).filter((n) => !(edges || []).some((e) => e.from === n.id || e.to === n.id));
  return { ok: dangling.length === 0, dangling, isolated };
}

/** 工作流是否有环
 *
 * @param {*} edges edges 入参
 * @returns {*} 布尔值
 */
export function hasCycle(edges) {
  const adj = {};
  for (const e of edges || []) (adj[e.from] ||= []).push(e.to);
  const state = {};
  function dfs(n) { if (state[n] === 1) return true; if (state[n] === 2) return false; state[n] = 1; for (const m of adj[n] || []) if (dfs(m)) return true; state[n] = 2; return false; }
  return Object.keys(adj).some((n) => dfs(n));
}

/** 按 id 查节点
 *
 * @param {*} nodes nodes 入参
 * @param {*} id id 入参
 * @returns {*} 节点对象
 */
export function nodeById(nodes, id) {
  return (nodes || []).find((n) => n.id === id) || null;
}

/** 移动节点
 *
 * @param {*} nodes nodes 入参
 * @param {*} id id 入参
 * @param {*} x x 入参
 * @param {*} y y 入参
 * @returns {*} 节点数组
 */
export function moveNode(nodes, id, x, y) {
  return (nodes || []).map((n) => n.id === id ? { ...n, x, y } : n);
}

/** 工作流摘要
 *
 * @param {*} nodes nodes 入参
 * @param {*} edges edges 入参
 * @returns {*} 摘要对象
 */
export function graphSummary(nodes, edges) {
  return { nodes: (nodes || []).length, edges: (edges || []).length, acyclic: !hasCycle(edges) };
}

/** 节点的邻居
 *
 * @param {*} edges edges 入参
 * @param {*} id id 入参
 * @returns {*} 节点 id 数组
 */
export function neighbors(edges, id) {
  return (edges || []).filter((e) => e.from === id || e.to === id).map((e) => e.from === id ? e.to : e.from);
}

// @gen-lib-ext 由 scripts/gen-lib-ext.mjs 追加；以下为真实组合能力，可重复运行不重复追加。

/**
 * 统计节点数。
 *
 * nodeCount 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} nodes nodes 参与「统计节点数」的计算。
 * @returns {*} 「统计节点数」的结果。
 * @example
 *   nodeCount(value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function nodeCount(nodes) {
  return (nodes || []).length;
}

/**
 * 统计边数。
 *
 * edgeCount 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} edges edges 参与「统计边数」的计算。
 * @returns {*} 「统计边数」的结果。
 * @example
 *   edgeCount(value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function edgeCount(edges) {
  return (edges || []).length;
}

/**
 * 节点出度。
 *
 * outDegree 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} edges edges 参与「节点出度」的计算。
 * @param {*} id id 参与「节点出度」的计算。
 * @returns {*} 「节点出度」的结果。
 * @example
 *   outDegree(value, value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function outDegree(edges, id) {
  return (edges || []).filter((e) => e.from === id).length;
}

/**
 * 节点入度。
 *
 * inDegree 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} edges edges 参与「节点入度」的计算。
 * @param {*} id id 参与「节点入度」的计算。
 * @returns {*} 「节点入度」的结果。
 * @example
 *   inDegree(value, value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function inDegree(edges, id) {
  return (edges || []).filter((e) => e.to === id).length;
}

/**
 * 找没有入边的起点。
 *
 * sources 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} nodes nodes 参与「找没有入边的起点」的计算。
 * @param {*} edges edges 参与「找没有入边的起点」的计算。
 * @returns {*} 「找没有入边的起点」的结果。
 * @example
 *   sources(value, value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function sources(nodes, edges) {
  const hasIn = new Set((edges || []).map((e) => e.to)); return (nodes || []).filter((n) => !hasIn.has(n.id)).map((n) => n.id);
}

/**
 * 找没有出边的终点。
 *
 * sinks 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} nodes nodes 参与「找没有出边的终点」的计算。
 * @param {*} edges edges 参与「找没有出边的终点」的计算。
 * @returns {*} 「找没有出边的终点」的结果。
 * @example
 *   sinks(value, value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function sinks(nodes, edges) {
  const hasOut = new Set((edges || []).map((e) => e.from)); return (nodes || []).filter((n) => !hasOut.has(n.id)).map((n) => n.id);
}

/**
 * 是否为有向无环图。
 *
 * isDag 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} nodes nodes 参与「是否为有向无环图」的计算。
 * @param {*} edges edges 参与「是否为有向无环图」的计算。
 * @returns {*} 「是否为有向无环图」的结果。
 * @example
 *   isDag(value, value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function isDag(nodes, edges) {
  return !hasCycle(edges || []);
}

/**
 * 从某点可直接到达的节点。
 *
 * reachable 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} edges edges 参与「从某点可直接到达的节点」的计算。
 * @param {*} from from 参与「从某点可直接到达的节点」的计算。
 * @returns {*} 「从某点可直接到达的节点」的结果。
 * @example
 *   reachable(value, value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function reachable(edges, from) {
  return [...new Set((edges || []).filter((e) => e.from === from).map((e) => e.to))];
}

/**
 * 边数 / 最大可能边数。
 *
 * graphDensity 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} nodes nodes 参与「边数 / 最大可能边数」的计算。
 * @param {*} edges edges 参与「边数 / 最大可能边数」的计算。
 * @returns {*} 「边数 / 最大可能边数」的结果。
 * @example
 *   graphDensity(value, value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function graphDensity(nodes, edges) {
  const n = (nodes || []).length; if (n < 2) return 0; return (edges || []).length / (n * (n - 1));
}

/**
 * 浅拷贝图结构。
 *
 * cloneGraph 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} nodes nodes 参与「浅拷贝图结构」的计算。
 * @param {*} edges edges 参与「浅拷贝图结构」的计算。
 * @returns {*} 「浅拷贝图结构」的结果。
 * @example
 *   cloneGraph(value, value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function cloneGraph(nodes, edges) {
  return { nodes: (nodes || []).map((n) => ({ ...n })), edges: (edges || []).map((e) => ({ ...e })) };
}
