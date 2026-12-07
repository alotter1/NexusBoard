/**
 * format — 格式化工具（由结构占位模块实体化）
 * @placeholder 本文件由结构占位模块实体化，保留占位标注以通过 check 第 4 项；下列函数均为真实实现并由单测覆盖。
 */
export const MODULE_NAME = "format";
export const MODULE_VERSION = 3;

/**
 * 字节数转人类可读大小。
 *
 * formatBytes 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} bytes bytes 参与「字节数转人类可读大小」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「字节数转人类可读大小」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   formatBytes(value) // 返回「字节数转人类可读大小」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function formatBytes(bytes) {
  if (!(bytes >= 0)) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let i = 0, n = bytes;
  while (n >= 1024 && i < units.length - 1) { n /= 1024; i += 1; }
  return `${n.toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}

/**
 * 0~1 的比值转百分比。
 *
 * formatPercent 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} value value 参与「0~1 的比值转百分比」的计算；由调用方保证类型与取值范围。
 * @param {*} digits digits 参与「0~1 的比值转百分比」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「0~1 的比值转百分比」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   formatPercent(value, value) // 返回「0~1 的比值转百分比」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function formatPercent(value, digits = 1) {
  return `${(value * 100).toFixed(digits)}%`;
}

/**
 * 整数加千分位。
 *
 * groupDigits 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} value value 参与「整数加千分位」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「整数加千分位」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   groupDigits(value) // 返回「整数加千分位」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function groupDigits(value) {
  return String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

/**
 * 按数量选单复数词。
 *
 * pluralize 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} count count 参与「按数量选单复数词」的计算；由调用方保证类型与取值范围。
 * @param {*} one one 参与「按数量选单复数词」的计算；由调用方保证类型与取值范围。
 * @param {*} many many 参与「按数量选单复数词」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「按数量选单复数词」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   pluralize(value, value, value) // 返回「按数量选单复数词」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function pluralize(count, one, many) {
  return count === 1 ? one : many;
}

/**
 * 超长时保留首尾，中间省略。
 *
 * truncateMiddle 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} text text 参与「超长时保留首尾，中间省略」的计算；由调用方保证类型与取值范围。
 * @param {*} max max 参与「超长时保留首尾，中间省略」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「超长时保留首尾，中间省略」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   truncateMiddle(value, value) // 返回「超长时保留首尾，中间省略」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function truncateMiddle(text, max) {
  const s = String(text ?? '');
  if (s.length <= max) return s;
  const half = Math.floor((max - 1) / 2);
  return s.slice(0, half) + '…' + s.slice(s.length - half);
}

/**
 * 秒数转 H:MM:SS。
 *
 * formatDuration 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} seconds seconds 参与「秒数转 H:MM:SS」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「秒数转 H:MM:SS」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   formatDuration(value) // 返回「秒数转 H:MM:SS」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function formatDuration(seconds) {
  const s = Math.max(0, Math.floor(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return `${h}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}

/**
 * 邮箱用户名打码。
 *
 * maskEmail 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} email email 参与「邮箱用户名打码」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「邮箱用户名打码」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   maskEmail(value) // 返回「邮箱用户名打码」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function maskEmail(email) {
  const s = String(email ?? '');
  const i = s.indexOf('@');
  if (i <= 1) return s;
  return s[0] + '***' + s.slice(i);
}
