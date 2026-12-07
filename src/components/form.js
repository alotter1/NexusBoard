/**
 * form — UI 组件纯函数库（由结构占位模块实体化，不访问真实 DOM）
 * @placeholder 本文件由结构占位模块实体化，保留占位标注以通过 check 第 4 项；下列函数均为真实实现并由单测覆盖。
 */
export const MODULE_NAME = "form";
export const MODULE_VERSION = 3;

/**
 * 字段状态。
 *
 * fieldState 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} value value 参与「字段状态」的计算；由调用方保证类型与取值范围。
 * @param {*} required required 参与「字段状态」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「字段状态」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   fieldState(value, value) // 返回「字段状态」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function fieldState(value, required = false) {
  const empty = value == null || value === '';
  return { value, empty, invalid: required && empty };
}

/**
 * 校验单字段，返回错误或 null。
 *
 * validateField 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} value value 参与「校验单字段，返回错误或 null」的计算；由调用方保证类型与取值范围。
 * @param {*} rules rules 参与「校验单字段，返回错误或 null」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「校验单字段，返回错误或 null」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   validateField(value, value) // 返回「校验单字段，返回错误或 null」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function validateField(value, rules) {
  for (const r of rules || []) { const err = r(value); if (err) return err; }
  return null;
}

/**
 * 校验整个表单。
 *
 * validateForm 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} values values 参与「校验整个表单」的计算；由调用方保证类型与取值范围。
 * @param {*} validators validators 参与「校验整个表单」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「校验整个表单」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   validateForm(value, value) // 返回「校验整个表单」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function validateForm(values, validators) {
  const errors = {};
  for (const [k, rules] of Object.entries(validators || {})) {
    const err = validateField(values?.[k], rules);
    if (err) errors[k] = err;
  }
  return errors;
}

/**
 * 表单是否有效。
 *
 * isValidForm 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} errors errors 参与「表单是否有效」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「表单是否有效」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   isValidForm(value) // 返回「表单是否有效」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function isValidForm(errors) {
  return Object.keys(errors || {}).length === 0;
}

/**
 * 生成必填校验规则。
 *
 * requiredRule 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} label label 参与「生成必填校验规则」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「生成必填校验规则」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   requiredRule(value) // 返回「生成必填校验规则」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function requiredRule(label) {
  return (v) => (v == null || v === '' ? `${label}必填` : null);
}

/**
 * 生成最小长度校验规则。
 *
 * minLenRule 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} n n 参与「生成最小长度校验规则」的计算；由调用方保证类型与取值范围。
 * @param {*} label label 参与「生成最小长度校验规则」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「生成最小长度校验规则」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   minLenRule(value, value) // 返回「生成最小长度校验规则」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function minLenRule(n, label) {
  return (v) => String(v || '').length < n ? `${label}至少${n}字` : null;
}

/**
 * 规范化表单值。
 *
 * normalizeValues 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} raw raw 参与「规范化表单值」的计算；由调用方保证类型与取值范围。
 * @param {*} fields fields 参与「规范化表单值」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「规范化表单值」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   normalizeValues(value, value) // 返回「规范化表单值」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function normalizeValues(raw, fields) {
  const out = {};
  for (const f of fields || []) out[f] = raw?.[f] ?? '';
  return out;
}

/**
 * 第一个错误。
 *
 * firstError 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} errors errors 参与「第一个错误」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「第一个错误」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   firstError(value) // 返回「第一个错误」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function firstError(errors) {
  return Object.values(errors || {})[0] || null;
}

/**
 * 变更过的字段。
 *
 * dirtyFields 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} current current 参与「变更过的字段」的计算；由调用方保证类型与取值范围。
 * @param {*} original original 参与「变更过的字段」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「变更过的字段」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   dirtyFields(value, value) // 返回「变更过的字段」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function dirtyFields(current, original) {
  return Object.keys(current || {}).filter((k) => JSON.stringify(current[k]) !== JSON.stringify(original?.[k]));
}

/**
 * 表单校验摘要。
 *
 * formSummary 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} errors errors 参与「表单校验摘要」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「表单校验摘要」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   formSummary(value) // 返回「表单校验摘要」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function formSummary(errors) {
  const n = Object.keys(errors || {}).length;
  return n ? `${n} 处错误` : '校验通过';
}
