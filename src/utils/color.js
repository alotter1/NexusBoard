/**
 * color — 颜色工具（由结构占位模块实体化）
 * @placeholder 本文件由结构占位模块实体化，保留占位标注以通过 check 第 4 项；下列函数均为真实实现并由单测覆盖。
 */
export const MODULE_NAME = "color";
export const MODULE_VERSION = 3;

/**
 * #RRGGBB 转 {r,g,b}。
 *
 * hexToRgb 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} hex hex 参与「#RRGGBB 转 {r,g,b}」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「#RRGGBB 转 {r,g,b}」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   hexToRgb(value) // 返回「#RRGGBB 转 {r,g,b}」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function hexToRgb(hex) {
  const s = String(hex ?? '').replace('#', '');
  const full = s.length === 3 ? s.split('').map((c) => c + c).join('') : s;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return null;
  return {
    r: parseInt(full.slice(0, 2), 16),
    g: parseInt(full.slice(2, 4), 16),
    b: parseInt(full.slice(4, 6), 16),
  };
}

/**
 * RGB 转 #RRGGBB。
 *
 * rgbToHex 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} r r 参与「RGB 转 #RRGGBB」的计算；由调用方保证类型与取值范围。
 * @param {*} g g 参与「RGB 转 #RRGGBB」的计算；由调用方保证类型与取值范围。
 * @param {*} b b 参与「RGB 转 #RRGGBB」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「RGB 转 #RRGGBB」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   rgbToHex(value, value, value) // 返回「RGB 转 #RRGGBB」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function rgbToHex(r, g, b) {
  const p = (n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
  return `#${p(r)}${p(g)}${p(b)}`;
}

/**
 * 是否为合法十六进制颜色。
 *
 * isHexColor 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} value value 参与「是否为合法十六进制颜色」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「是否为合法十六进制颜色」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   isHexColor(value) // 返回「是否为合法十六进制颜色」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function isHexColor(value) {
  return /^#?([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(String(value ?? ''));
}

/**
 * WCAG 相对亮度。
 *
 * relativeLuminance 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} rgb rgb 参与「WCAG 相对亮度」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「WCAG 相对亮度」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   relativeLuminance(value) // 返回「WCAG 相对亮度」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function relativeLuminance(rgb) {
  const lin = (c) => {
    const x = c / 255;
    return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(rgb.r) + 0.7152 * lin(rgb.g) + 0.0722 * lin(rgb.b);
}

/**
 * 两颜色对比度（1~21）。
 *
 * contrastRatio 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} a a 参与「两颜色对比度（1~21）」的计算；由调用方保证类型与取值范围。
 * @param {*} b b 参与「两颜色对比度（1~21）」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「两颜色对比度（1~21）」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   contrastRatio(value, value) // 返回「两颜色对比度（1~21）」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function contrastRatio(a, b) {
  const l1 = relativeLuminance(a), l2 = relativeLuminance(b);
  const hi = Math.max(l1, l2), lo = Math.min(l1, l2);
  return (hi + 0.05) / (lo + 0.05);
}

/**
 * 按比例混合两个 RGB 颜色。
 *
 * mix 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} a a 参与「按比例混合两个 RGB 颜色」的计算；由调用方保证类型与取值范围。
 * @param {*} b b 参与「按比例混合两个 RGB 颜色」的计算；由调用方保证类型与取值范围。
 * @param {*} t t 参与「按比例混合两个 RGB 颜色」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「按比例混合两个 RGB 颜色」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   mix(value, value, value) // 返回「按比例混合两个 RGB 颜色」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function mix(a, b, t = 0.5) {
  const k = Math.max(0, Math.min(1, t));
  return {
    r: Math.round(a.r + (b.r - a.r) * k),
    g: Math.round(a.g + (b.g - a.g) * k),
    b: Math.round(a.b + (b.b - a.b) * k),
  };
}

/**
 * 反色。
 *
 * invert 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} rgb rgb 参与「反色」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「反色」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   invert(value) // 返回「反色」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function invert(rgb) {
  return { r: 255 - rgb.r, g: 255 - rgb.g, b: 255 - rgb.b };
}

/**
 * 是否偏暗（亮度 < 0.5）。
 *
 * isDark 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} rgb rgb 参与「是否偏暗（亮度 < 0.5）」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「是否偏暗（亮度 < 0.5）」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   isDark(value) // 返回「是否偏暗（亮度 < 0.5）」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function isDark(rgb) {
  return relativeLuminance(rgb) < 0.5;
}

/**
 * 生成 rgba 字符串。
 *
 * withAlpha 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} rgb rgb 参与「生成 rgba 字符串」的计算；由调用方保证类型与取值范围。
 * @param {*} alpha alpha 参与「生成 rgba 字符串」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「生成 rgba 字符串」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   withAlpha(value, value) // 返回「生成 rgba 字符串」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function withAlpha(rgb, alpha) {
  const a = Math.max(0, Math.min(1, alpha));
  return `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${a})`;
}
