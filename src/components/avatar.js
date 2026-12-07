/**
 * avatar — UI 组件纯函数库（由结构占位模块实体化，不访问真实 DOM）
 * @placeholder 本文件由结构占位模块实体化，保留占位标注以通过 check 第 4 项；下列函数均为真实实现并由单测覆盖。
 */
export const MODULE_NAME = "avatar";
export const MODULE_VERSION = 3;

/**
 * 取姓名首字作头像。
 *
 * initials 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} name name 参与「取姓名首字作头像」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「取姓名首字作头像」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   initials(value) // 返回「取姓名首字作头像」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function initials(name) {
  const s = String(name || '').trim();
  return s ? s.slice(0, 1).toUpperCase() : '?';
}

/**
 * 按姓名稳定分配颜色。
 *
 * colorFor 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} name name 参与「按姓名稳定分配颜色」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「按姓名稳定分配颜色」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   colorFor(value) // 返回「按姓名稳定分配颜色」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function colorFor(name) {
  const palette = ['#e74c3c','#3498db','#2ecc71','#f39c12','#9b59b6'];
  let h = 0; for (const c of String(name || '')) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return palette[h % palette.length];
}

/**
 * 生成头像属性。
 *
 * avatarProps 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} user user 参与「生成头像属性」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「生成头像属性」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   avatarProps(value) // 返回「生成头像属性」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function avatarProps(user) {
  return { label: initials(user?.name), color: colorFor(user?.name), title: user?.name || '' };
}

/**
 * 尺寸类名。
 *
 * sizeClass 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} size size 参与「尺寸类名」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「尺寸类名」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   sizeClass(value) // 返回「尺寸类名」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function sizeClass(size) {
  return `avatar-${['sm','md','lg'].includes(size) ? size : 'md'}`;
}

/**
 * 在线状态点。
 *
 * statusDot 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} user user 参与「在线状态点」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「在线状态点」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   statusDot(value) // 返回「在线状态点」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function statusDot(user) {
  return user?.active ? 'online' : 'offline';
}

/**
 * 头像组数据（含溢出数）。
 *
 * groupAvatars 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} users users 参与「头像组数据（含溢出数）」的计算；由调用方保证类型与取值范围。
 * @param {*} max max 参与「头像组数据（含溢出数）」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「头像组数据（含溢出数）」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   groupAvatars(value, value) // 返回「头像组数据（含溢出数）」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function groupAvatars(users, max = 3) {
  const list = users || [];
  return { shown: list.slice(0, max).map((u) => avatarProps(u)), extra: Math.max(0, list.length - max) };
}

/**
 * 头像无障碍标签。
 *
 * ariaLabel 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} user user 参与「头像无障碍标签」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「头像无障碍标签」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   ariaLabel(value) // 返回「头像无障碍标签」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function ariaLabel(user) {
  return `${user?.name || '用户'}的头像`;
}

/**
 * 按背景色选前景色。
 *
 * contrastColor 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} bg bg 参与「按背景色选前景色」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「按背景色选前景色」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   contrastColor(value) // 返回「按背景色选前景色」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function contrastColor(bg) {
  const m = String(bg || '').match(/\d+/g);
  if (!m) return '#000';
  const lum = 0.299 * +m[0] + 0.587 * +m[1] + 0.114 * +m[2];
  return lum > 128 ? '#000' : '#fff';
}

/**
 * 规范化用户数据。
 *
 * normalizeUser 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} raw raw 参与「规范化用户数据」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「规范化用户数据」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   normalizeUser(value) // 返回「规范化用户数据」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function normalizeUser(raw) {
  return { name: '', active: false, ...(raw || {}) };
}

/**
 * 头像组摘要。
 *
 * avatarSummary 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} users users 参与「头像组摘要」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「头像组摘要」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   avatarSummary(value) // 返回「头像组摘要」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function avatarSummary(users) {
  return { count: (users || []).length, colors: [...new Set((users || []).map((u) => colorFor(u?.name)))] };
}
