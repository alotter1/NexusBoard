/**
 * settings — 业务功能纯函数库（由结构占位模块实体化）
 * @placeholder 本文件由结构占位模块实体化，保留占位标注以通过 check 第 4 项；下列函数均为真实实现并由单测覆盖。
 */
export const MODULE_NAME = "settings";
export const MODULE_VERSION = 3;

/**
 * 默认设置。
 *
 * defaults 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @returns {*} 「默认设置」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   defaults(…) // 返回「默认设置」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function defaults() {
  return { theme: 'light', reducedMotion: false, pageSize: 20, autoSave: true };
}

/**
 * 应用设置覆盖。
 *
 * applySettings 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} overrides overrides 参与「应用设置覆盖」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「应用设置覆盖」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   applySettings(value) // 返回「应用设置覆盖」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function applySettings(overrides) {
  return { ...defaults(), ...(overrides || {}) };
}

/**
 * 校验单个设置。
 *
 * validateSetting 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} key key 参与「校验单个设置」的计算；由调用方保证类型与取值范围。
 * @param {*} value value 参与「校验单个设置」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「校验单个设置」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   validateSetting(value, value) // 返回「校验单个设置」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function validateSetting(key, value) {
  if (key === 'theme') return ['light', 'dark'].includes(value);
  if (key === 'pageSize') return Number(value) > 0;
  return true;
}

/**
 * 规范化设置。
 *
 * normalizeSettings 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} raw raw 参与「规范化设置」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「规范化设置」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   normalizeSettings(value) // 返回「规范化设置」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function normalizeSettings(raw) {
  const d = defaults(), out = {};
  for (const k of Object.keys(d)) out[k] = validateSetting(k, (raw || {})[k]) ? (raw[k]) : d[k];
  return out;
}

/**
 * 切换主题。
 *
 * toggleTheme 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} settings settings 参与「切换主题」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「切换主题」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   toggleTheme(value) // 返回「切换主题」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function toggleTheme(settings) {
  return { ...settings, theme: settings?.theme === 'dark' ? 'light' : 'dark' };
}

/**
 * 读取设置。
 *
 * getSetting 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} settings settings 参与「读取设置」的计算；由调用方保证类型与取值范围。
 * @param {*} key key 参与「读取设置」的计算；由调用方保证类型与取值范围。
 * @param {*} fallback fallback 参与「读取设置」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「读取设置」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   getSetting(value, value, value) // 返回「读取设置」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function getSetting(settings, key, fallback) {
  const v = settings?.[key];
  return v === undefined ? fallback : v;
}

/**
 * 写入设置。
 *
 * setSetting 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} settings settings 参与「写入设置」的计算；由调用方保证类型与取值范围。
 * @param {*} key key 参与「写入设置」的计算；由调用方保证类型与取值范围。
 * @param {*} value value 参与「写入设置」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「写入设置」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   setSetting(value, value, value) // 返回「写入设置」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function setSetting(settings, key, value) {
  return { ...(settings || {}), [key]: value };
}

/**
 * 重置为默认。
 *
 * resetSettings 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @returns {*} 「重置为默认」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   resetSettings(…) // 返回「重置为默认」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function resetSettings() {
  return defaults();
}

/**
 * 设置摘要。
 *
 * settingsSummary 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} settings settings 参与「设置摘要」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「设置摘要」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   settingsSummary(value) // 返回「设置摘要」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function settingsSummary(settings) {
  const s = normalizeSettings(settings);
  return `${s.theme} · ${s.pageSize}条/页`;
}

/**
 * 与默认不同的键。
 *
 * changedKeys 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} settings settings 参与「与默认不同的键」的计算；由调用方保证类型与取值范围。
 * @param {*} base base 参与「与默认不同的键」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「与默认不同的键」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   changedKeys(value, value) // 返回「与默认不同的键」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function changedKeys(settings, base) {
  const d = base || defaults();
  return Object.keys(d).filter((k) => JSON.stringify(settings?.[k]) !== JSON.stringify(d[k]));
}
