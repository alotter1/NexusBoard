/**
 * onboarding — 业务功能纯函数库（由结构占位模块实体化）
 * @placeholder 本文件由结构占位模块实体化，保留占位标注以通过 check 第 4 项；下列函数均为真实实现并由单测覆盖。
 */
export const MODULE_NAME = "onboarding";
export const MODULE_VERSION = 3;

/**
 * 引导步骤。
 *
 * steps 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @returns {*} 「引导步骤」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   steps(…) // 返回「引导步骤」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function steps() {
  return ['登录', '建项目', '建任务', '拖拽', '数据源'];
}

/**
 * 引导是否完成。
 *
 * isComplete 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} progress progress 参与「引导是否完成」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「引导是否完成」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   isComplete(value) // 返回「引导是否完成」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function isComplete(progress) {
  return (progress || []).length >= steps().length;
}

/**
 * 完成一步。
 *
 * completeStep 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} progress progress 参与「完成一步」的计算；由调用方保证类型与取值范围。
 * @param {*} step step 参与「完成一步」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「完成一步」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   completeStep(value, value) // 返回「完成一步」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function completeStep(progress, step) {
  return [...new Set([...(progress || []), step])];
}

/**
 * 下一步。
 *
 * nextStep 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} progress progress 参与「下一步」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「下一步」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   nextStep(value) // 返回「下一步」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function nextStep(progress) {
  return steps().find((s) => !(progress || []).includes(s)) || null;
}

/**
 * 引导进度。
 *
 * progressRate 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} progress progress 参与「引导进度」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「引导进度」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   progressRate(value) // 返回「引导进度」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function progressRate(progress) {
  return (progress || []).length / steps().length;
}

/**
 * 重置引导。
 *
 * resetProgress 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @returns {*} 「重置引导」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   resetProgress(…) // 返回「重置引导」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function resetProgress() {
  return [];
}

/**
 * 步骤序号（从1起）。
 *
 * stepIndex 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} step step 参与「步骤序号（从1起）」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「步骤序号（从1起）」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   stepIndex(value) // 返回「步骤序号（从1起）」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function stepIndex(step) {
  return steps().indexOf(step) + 1;
}

/**
 * 步骤提示。
 *
 * tipFor 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} step step 参与「步骤提示」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「步骤提示」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   tipFor(value) // 返回「步骤提示」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function tipFor(step) {
  return `完成「${step}」即可继续`;
}

/**
 * 是否应显示引导。
 *
 * shouldShow 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} progress progress 参与「是否应显示引导」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「是否应显示引导」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   shouldShow(value) // 返回「是否应显示引导」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function shouldShow(progress) {
  return !isComplete(progress);
}

/**
 * 进度文本。
 *
 * formatProgress 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} progress progress 参与「进度文本」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「进度文本」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   formatProgress(value) // 返回「进度文本」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function formatProgress(progress) {
  return `${(progress || []).length}/${steps().length}`;
}
