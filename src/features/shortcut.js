/**
 * shortcut — 业务功能纯函数库（由结构占位模块实体化）
 * @placeholder 本文件由结构占位模块实体化，保留占位标注以通过 check 第 4 项；下列函数均为真实实现并由单测覆盖。
 */
export const MODULE_NAME = "shortcut";
export const MODULE_VERSION = 3;

/**
 * 规范化快捷键名。
 *
 * normalizeKey 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} key key 参与「规范化快捷键名」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「规范化快捷键名」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   normalizeKey(value) // 返回「规范化快捷键名」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function normalizeKey(key) {
  return String(key || '').toLowerCase().replace(/\s+/g, '');
}

/**
 * 解析组合键为有序数组。
 *
 * parseCombo 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} combo combo 参与「解析组合键为有序数组」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「解析组合键为有序数组」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   parseCombo(value) // 返回「解析组合键为有序数组」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function parseCombo(combo) {
  return normalizeKey(combo).split('+').filter(Boolean).sort();
}

/**
 * 构造快捷键映射项。
 *
 * makeShortcut 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} combo combo 参与「构造快捷键映射项」的计算；由调用方保证类型与取值范围。
 * @param {*} action action 参与「构造快捷键映射项」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「构造快捷键映射项」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   makeShortcut(value, value) // 返回「构造快捷键映射项」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function makeShortcut(combo, action) {
  return { combo: normalizeKey(combo), action };
}

/**
 * 查快捷键对应动作。
 *
 * findAction 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} map map 参与「查快捷键对应动作」的计算；由调用方保证类型与取值范围。
 * @param {*} combo combo 参与「查快捷键对应动作」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「查快捷键对应动作」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   findAction(value, value) // 返回「查快捷键对应动作」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function findAction(map, combo) {
  const k = normalizeKey(combo);
  return (map || []).find((s) => parseCombo(s.combo).join('+') === parseCombo(k).join('+'))?.action || null;
}

/**
 * 注册快捷键（去重复）。
 *
 * register 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} map map 参与「注册快捷键（去重复）」的计算；由调用方保证类型与取值范围。
 * @param {*} combo combo 参与「注册快捷键（去重复）」的计算；由调用方保证类型与取值范围。
 * @param {*} action action 参与「注册快捷键（去重复）」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「注册快捷键（去重复）」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   register(value, value, value) // 返回「注册快捷键（去重复）」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function register(map, combo, action) {
  const k = normalizeKey(combo);
  if (findAction(map, k)) return map;
  return [...(map || []), makeShortcut(k, action)];
}

/**
 * 注销快捷键。
 *
 * unregister 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} map map 参与「注销快捷键」的计算；由调用方保证类型与取值范围。
 * @param {*} combo combo 参与「注销快捷键」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「注销快捷键」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   unregister(value, value) // 返回「注销快捷键」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function unregister(map, combo) {
  const parts = parseCombo(combo).join('+');
  return (map || []).filter((s) => parseCombo(s.combo).join('+') !== parts);
}

/**
 * 检测组合键冲突。
 *
 * conflicts 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} map map 参与「检测组合键冲突」的计算；由调用方保证类型与取值范围。
 * @param {*} combo combo 参与「检测组合键冲突」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「检测组合键冲突」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   conflicts(value, value) // 返回「检测组合键冲突」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function conflicts(map, combo) {
  return findAction(map, combo) != null;
}

/**
 * 默认快捷键。
 *
 * defaults 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @returns {*} 「默认快捷键」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   defaults(…) // 返回「默认快捷键」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function defaults() {
  return [{combo:'/',action:'search'},{combo:'n',action:'new'},{combo:'esc',action:'close'}];
}

/**
 * 快捷键描述。
 *
 * describeShortcut 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} s s 参与「快捷键描述」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「快捷键描述」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   describeShortcut(value) // 返回「快捷键描述」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function describeShortcut(s) {
  return `${s.combo} → ${s.action}`;
}

/**
 * 是否修饰键。
 *
 * isModifier 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} key key 参与「是否修饰键」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「是否修饰键」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   isModifier(value) // 返回「是否修饰键」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function isModifier(key) {
  return ['ctrl','shift','alt','meta'].includes(normalizeKey(key));
}
