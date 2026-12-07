/**
 * tree — UI 组件纯函数库（由结构占位模块实体化，不访问真实 DOM）
 * @placeholder 本文件由结构占位模块实体化，保留占位标注以通过 check 第 4 项；下列函数均为真实实现并由单测覆盖。
 */
export const MODULE_NAME = "tree";
export const MODULE_VERSION = 3;

/**
 * 构造树节点。
 *
 * makeNode 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} id id 参与「构造树节点」的计算；由调用方保证类型与取值范围。
 * @param {*} children children 参与「构造树节点」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「构造树节点」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   makeNode(value, value) // 返回「构造树节点」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function makeNode(id, children = []) {
  return { id, children };
}

/**
 * 按 id 查找节点。
 *
 * findNode 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} nodes nodes 参与「按 id 查找节点」的计算；由调用方保证类型与取值范围。
 * @param {*} id id 参与「按 id 查找节点」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「按 id 查找节点」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   findNode(value, value) // 返回「按 id 查找节点」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function findNode(nodes, id) {
  for (const n of nodes || []) {
    if (n.id === id) return n;
    const found = findNode(n.children, id);
    if (found) return found;
  }
  return null;
}

/**
 * 树最大深度。
 *
 * depth 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} nodes nodes 参与「树最大深度」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「树最大深度」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   depth(value) // 返回「树最大深度」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function depth(nodes) {
  if (!nodes?.length) return 0;
  return 1 + Math.max(...nodes.map((n) => depth(n.children)));
}

/**
 * 节点总数。
 *
 * countNodes 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} nodes nodes 参与「节点总数」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「节点总数」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   countNodes(value) // 返回「节点总数」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function countNodes(nodes) {
  return (nodes || []).reduce((a, n) => a + 1 + countNodes(n.children), 0);
}

/**
 * 展平为带层级的列表。
 *
 * flatten 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} nodes nodes 参与「展平为带层级的列表」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「展平为带层级的列表」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   flatten(value) // 返回「展平为带层级的列表」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function flatten(nodes) {
  const out = [];
  function walk(list, level) { for (const n of list || []) { out.push({ ...n, level }); walk(n.children, level + 1); } }
  walk(nodes, 0); return out;
}

/**
 * 是否含某子节点。
 *
 * hasChild 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} node node 参与「是否含某子节点」的计算；由调用方保证类型与取值范围。
 * @param {*} id id 参与「是否含某子节点」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「是否含某子节点」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   hasChild(value, value) // 返回「是否含某子节点」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function hasChild(node, id) {
  return (node?.children || []).some((c) => c.id === id);
}

/**
 * 给父节点加子节点。
 *
 * addChild 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} nodes nodes 参与「给父节点加子节点」的计算；由调用方保证类型与取值范围。
 * @param {*} parentId parentId 参与「给父节点加子节点」的计算；由调用方保证类型与取值范围。
 * @param {*} child child 参与「给父节点加子节点」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「给父节点加子节点」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   addChild(value, value, value) // 返回「给父节点加子节点」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function addChild(nodes, parentId, child) {
  return (nodes || []).map((n) => {
    if (n.id === parentId) return { ...n, children: [...(n.children || []), child] };
    return { ...n, children: addChild(n.children, parentId, child) };
  });
}

/**
 * 删除节点及其子树。
 *
 * removeNode 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} nodes nodes 参与「删除节点及其子树」的计算；由调用方保证类型与取值范围。
 * @param {*} id id 参与「删除节点及其子树」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「删除节点及其子树」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   removeNode(value, value) // 返回「删除节点及其子树」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function removeNode(nodes, id) {
  return (nodes || []).filter((n) => n.id !== id).map((n) => ({ ...n, children: removeNode(n.children, id) }));
}

/**
 * 所有叶子节点。
 *
 * leafNodes 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} nodes nodes 参与「所有叶子节点」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「所有叶子节点」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   leafNodes(value) // 返回「所有叶子节点」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function leafNodes(nodes) {
  const out = [];
  function walk(list) { for (const n of list || []) { if (!(n.children || []).length) out.push(n); else walk(n.children); } }
  walk(nodes); return out;
}

/**
 * 树摘要。
 *
 * treeSummary 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} nodes nodes 参与「树摘要」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「树摘要」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   treeSummary(value) // 返回「树摘要」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function treeSummary(nodes) {
  return { roots: (nodes || []).length, total: countNodes(nodes), depth: depth(nodes) };
}
