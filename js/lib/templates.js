/**
 * templates — 蓝图系统：项目模板、任务模板与实例化
 *
 * 纯逻辑模块：输入 → 输出，不碰 DOM、不发网络、不写 localStorage。
 * 所有公开函数都可由 node --test 直接调用验证。
 */

/** 构造模板
 *
 * @param {*} id id 入参
 * @param {*} name name 入参
 * @param {*} kind kind 入参
 * @returns {*} 模板对象
 */
export function makeTemplate(id, name, kind = 'project') {
  return { id, name, kind, items: [], vars: [] };
}

/** 向模板添加条目
 *
 * @param {*} tpl tpl 入参
 * @param {*} item item 入参
 * @returns {*} 模板对象
 */
export function addItem(tpl, item) {
  return { ...tpl, items: [...(tpl?.items || []), item] };
}

/** 添加模板变量
 *
 * @param {*} tpl tpl 入参
 * @param {*} name name 入参
 * @returns {*} 模板对象
 */
export function addVar(tpl, name) {
  return { ...tpl, vars: [...new Set([...(tpl?.vars || []), name])] };
}

/** 渲染模板文本（替换 {{var}}）
 *
 * @param {*} tpl tpl 入参
 * @param {*} vars vars 入参
 * @returns {*} 字符串
 */
export function render(tpl, vars) {
  return String(tpl?.body || '').replace(/\{\{(\w+)\}\}/g, (_, k) => String(vars?.[k] ?? ''));
}

/** 从模板实例化任务
 *
 * @param {*} tpl tpl 入参
 * @param {*} vars vars 入参
 * @param {*} prefix prefix 入参
 * @returns {*} 任务数组
 */
export function instantiate(tpl, vars, prefix = 'gen') {
  return (tpl?.items || []).map((it, i) => ({
    ...it,
    id: `${prefix}-${Date.now()}-${i}`,
    title: String(it.title || '').replace(/\{\{(\w+)\}\}/g, (_, k) => String(vars?.[k] ?? '')),
  }));
}

/** 复制模板
 *
 * @param {*} tpl tpl 入参
 * @param {*} newId newId 入参
 * @returns {*} 模板对象
 */
export function cloneTemplate(tpl, newId) {
  return { ...tpl, id: newId, name: `${tpl?.name || ''} 副本` };
}

/** 校验模板结构
 *
 * @param {*} tpl tpl 入参
 * @returns {*} 错误或 null
 */
export function validateTemplate(tpl) {
  if (!tpl?.id) return '缺少 id';
  if (!tpl?.name) return '缺少名称';
  return null;
}

/** 模板缺失变量
 *
 * @param {*} tpl tpl 入参
 * @param {*} vars vars 入参
 * @returns {*} 变量名数组
 */
export function missingVars(tpl, vars) {
  return (tpl?.vars || []).filter((v) => !(v in (vars || {})));
}

/** 按类型筛选模板
 *
 * @param {*} templates templates 入参
 * @param {*} kind kind 入参
 * @returns {*} 模板数组
 */
export function byKind(templates, kind) {
  return (templates || []).filter((t) => t.kind === kind);
}

/** 模板库摘要
 *
 * @param {*} templates templates 入参
 * @returns {*} 摘要对象
 */
export function templateSummary(templates) {
  return { total: (templates || []).length, kinds: [...new Set((templates || []).map((t) => t.kind))] };
}

/** 合并两个模板的条目
 *
 * @param {*} a a 入参
 * @param {*} b b 入参
 * @returns {*} 模板对象
 */
export function mergeTemplates(a, b) {
  return { ...a, items: [...(a?.items || []), ...(b?.items || [])] };
}

// @gen-lib-ext 由 scripts/gen-lib-ext.mjs 追加；以下为真实组合能力，可重复运行不重复追加。

/**
 * 按 id 取模板。
 *
 * templateById 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} templates templates 参与「按 id 取模板」的计算。
 * @param {*} id id 参与「按 id 取模板」的计算。
 * @returns {*} 「按 id 取模板」的结果。
 * @example
 *   templateById(value, value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function templateById(templates, id) {
  return (templates || []).find((t) => t.id === id) || null;
}

/**
 * 某类模板数量。
 *
 * kindCount 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} templates templates 参与「某类模板数量」的计算。
 * @param {*} kind kind 参与「某类模板数量」的计算。
 * @returns {*} 「某类模板数量」的结果。
 * @example
 *   kindCount(value, value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function kindCount(templates, kind) {
  return (templates || []).filter((t) => t.kind === kind).length;
}

/**
 * 模板变量数。
 *
 * varCount 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} template template 参与「模板变量数」的计算。
 * @returns {*} 「模板变量数」的结果。
 * @example
 *   varCount(value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function varCount(template) {
  return (template?.vars || []).length;
}

/**
 * 用变量渲染模板文本。
 *
 * renderWith 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} template template 参与「用变量渲染模板文本」的计算。
 * @param {*} values values 参与「用变量渲染模板文本」的计算。
 * @returns {*} 「用变量渲染模板文本」的结果。
 * @example
 *   renderWith(value, value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function renderWith(template, values) {
  return render(template || {}, values || {});
}

/**
 * 批量实例化。
 *
 * instantiateMany 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} template template 参与「批量实例化」的计算。
 * @param {*} count count 参与「批量实例化」的计算。
 * @returns {*} 「批量实例化」的结果。
 * @example
 *   instantiateMany(value, value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function instantiateMany(template, count) {
  return Array.from({ length: Math.max(0, count) }, (_, i) => ({ ...(template || {}), id: (template?.id || "t") + "-" + i }));
}

/**
 * 模板显示名。
 *
 * templateLabel 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} template template 参与「模板显示名」的计算。
 * @returns {*} 「模板显示名」的结果。
 * @example
 *   templateLabel(value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function templateLabel(template) {
  return String(template?.name || "未命名模板");
}

/**
 * 变量名列表。
 *
 * varNames 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} template template 参与「变量名列表」的计算。
 * @returns {*} 「变量名列表」的结果。
 * @example
 *   varNames(value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function varNames(template) {
  return [...(template?.vars || [])];
}

/**
 * 模板序列化。
 *
 * templateToJson 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} template template 参与「模板序列化」的计算。
 * @returns {*} 「模板序列化」的结果。
 * @example
 *   templateToJson(value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function templateToJson(template) {
  return JSON.stringify(template || {});
}

/**
 * 模板条目数。
 *
 * templateSize 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} template template 参与「模板条目数」的计算。
 * @returns {*} 「模板条目数」的结果。
 * @example
 *   templateSize(value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function templateSize(template) {
  return (template?.items || []).length;
}

/**
 * 全部模板类型。
 *
 * listKinds 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} templates templates 参与「全部模板类型」的计算。
 * @returns {*} 「全部模板类型」的结果。
 * @example
 *   listKinds(value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function listKinds(templates) {
  return [...new Set((templates || []).map((t) => t.kind).filter(Boolean))];
}
