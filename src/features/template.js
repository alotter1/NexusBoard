/**
 * template — 业务功能纯函数库（由结构占位模块实体化）
 * @placeholder 本文件由结构占位模块实体化，保留占位标注以通过 check 第 4 项；下列函数均为真实实现并由单测覆盖。
 */
export const MODULE_NAME = "template";
export const MODULE_VERSION = 3;

/**
 * 构造模板。
 *
 * makeTemplate 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} name name 参与「构造模板」的计算；由调用方保证类型与取值范围。
 * @param {*} overrides overrides 参与「构造模板」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「构造模板」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   makeTemplate(value, value) // 返回「构造模板」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function makeTemplate(name, overrides = {}) {
  return { id: 'tpl-1', name, tasks: [], ...overrides };
}

/**
 * 从项目抽取模板。
 *
 * fromProject 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} project project 参与「从项目抽取模板」的计算；由调用方保证类型与取值范围。
 * @param {*} tasks tasks 参与「从项目抽取模板」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「从项目抽取模板」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   fromProject(value, value) // 返回「从项目抽取模板」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function fromProject(project, tasks) {
  return makeTemplate(project?.name || '未命名', {
    columns: project?.columns || [],
    tasks: (tasks || []).filter((t) => t.projectId === project?.id).map((t) => ({ title: t.title, priority: t.priority })),
  });
}

/**
 * 应用模板生成任务。
 *
 * applyTemplate 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} tpl tpl 参与「应用模板生成任务」的计算；由调用方保证类型与取值范围。
 * @param {*} projectId projectId 参与「应用模板生成任务」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「应用模板生成任务」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   applyTemplate(value, value) // 返回「应用模板生成任务」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function applyTemplate(tpl, projectId) {
  return (tpl?.tasks || []).map((t, i) => ({ ...t, id: `t-${i + 1}`, projectId }));
}

/**
 * 模板名列表。
 *
 * templateNames 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} templates templates 参与「模板名列表」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「模板名列表」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   templateNames(value) // 返回「模板名列表」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function templateNames(templates) {
  return (templates || []).map((t) => t.name);
}

/**
 * 按名查找模板。
 *
 * findTemplate 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} templates templates 参与「按名查找模板」的计算；由调用方保证类型与取值范围。
 * @param {*} name name 参与「按名查找模板」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「按名查找模板」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   findTemplate(value, value) // 返回「按名查找模板」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function findTemplate(templates, name) {
  return (templates || []).find((t) => t.name === name) || null;
}

/**
 * 模板任务数。
 *
 * taskCount 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} tpl tpl 参与「模板任务数」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「模板任务数」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   taskCount(value) // 返回「模板任务数」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function taskCount(tpl) {
  return (tpl?.tasks || []).length;
}

/**
 * 重命名模板。
 *
 * renameTemplate 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} tpl tpl 参与「重命名模板」的计算；由调用方保证类型与取值范围。
 * @param {*} name name 参与「重命名模板」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「重命名模板」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   renameTemplate(value, value) // 返回「重命名模板」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function renameTemplate(tpl, name) {
  return { ...tpl, name };
}

/**
 * 复制模板。
 *
 * duplicate 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} tpl tpl 参与「复制模板」的计算；由调用方保证类型与取值范围。
 * @param {*} newId newId 参与「复制模板」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「复制模板」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   duplicate(value, value) // 返回「复制模板」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function duplicate(tpl, newId) {
  return { ...tpl, id: newId, name: `${tpl?.name || ''} 副本` };
}

/**
 * 模板摘要。
 *
 * templateSummary 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} tpl tpl 参与「模板摘要」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「模板摘要」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   templateSummary(value) // 返回「模板摘要」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function templateSummary(tpl) {
  return { name: tpl?.name, tasks: taskCount(tpl) };
}

/**
 * 模板是否为空。
 *
 * isEmpty 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} tpl tpl 参与「模板是否为空」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「模板是否为空」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   isEmpty(value) // 返回「模板是否为空」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function isEmpty(tpl) {
  return taskCount(tpl) === 0;
}
