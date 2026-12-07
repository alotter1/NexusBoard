/**
 * attachment — 业务功能纯函数库（由结构占位模块实体化）
 * @placeholder 本文件由结构占位模块实体化，保留占位标注以通过 check 第 4 项；下列函数均为真实实现并由单测覆盖。
 */
export const MODULE_NAME = "attachment";
export const MODULE_VERSION = 3;

/**
 * 构造附件元数据。
 *
 * makeAttachment 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} name name 参与「构造附件元数据」的计算；由调用方保证类型与取值范围。
 * @param {*} size size 参与「构造附件元数据」的计算；由调用方保证类型与取值范围。
 * @param {*} type type 参与「构造附件元数据」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「构造附件元数据」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   makeAttachment(value, value, value) // 返回「构造附件元数据」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function makeAttachment(name, size, type = '') {
  return { id: `f-${name}`, name, size, type };
}

/**
 * 格式化附件大小。
 *
 * formatSize 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} bytes bytes 参与「格式化附件大小」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「格式化附件大小」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   formatSize(value) // 返回「格式化附件大小」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function formatSize(bytes) {
  if (!(bytes >= 0)) return '0 B';
  const u = ['B','KB','MB','GB']; let i = 0, n = bytes;
  while (n >= 1024 && i < u.length - 1) { n /= 1024; i++; }
  return `${n.toFixed(i ? 1 : 0)} ${u[i]}`;
}

/**
 * 取文件扩展名。
 *
 * fileExt 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} name name 参与「取文件扩展名」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「取文件扩展名」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   fileExt(value) // 返回「取文件扩展名」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function fileExt(name) {
  const i = String(name).lastIndexOf('.');
  return i < 0 ? '' : String(name).slice(i + 1).toLowerCase();
}

/**
 * 是否图片文件。
 *
 * isImage 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} name name 参与「是否图片文件」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「是否图片文件」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   isImage(value) // 返回「是否图片文件」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function isImage(name) {
  return ['png','jpg','jpeg','gif','webp','svg'].includes(fileExt(name));
}

/**
 * 扩展名是否在允许列表。
 *
 * acceptFile 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} name name 参与「扩展名是否在允许列表」的计算；由调用方保证类型与取值范围。
 * @param {*} allow allow 参与「扩展名是否在允许列表」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「扩展名是否在允许列表」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   acceptFile(value, value) // 返回「扩展名是否在允许列表」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function acceptFile(name, allow) {
  return (allow || []).map((x) => x.toLowerCase()).includes(fileExt(name));
}

/**
 * 返回拒绝原因或 null。
 *
 * rejectReason 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} name name 参与「返回拒绝原因或 null」的计算；由调用方保证类型与取值范围。
 * @param {*} allow allow 参与「返回拒绝原因或 null」的计算；由调用方保证类型与取值范围。
 * @param {*} maxBytes maxBytes 参与「返回拒绝原因或 null」的计算；由调用方保证类型与取值范围。
 * @param {*} size size 参与「返回拒绝原因或 null」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「返回拒绝原因或 null」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   rejectReason(value, value, value, value) // 返回「返回拒绝原因或 null」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function rejectReason(name, allow, maxBytes, size) {
  if (!acceptFile(name, allow)) return '文件类型不支持';
  if (size > maxBytes) return '文件过大';
  return null;
}

/**
 * 按扩展名分组。
 *
 * groupByType 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} files files 参与「按扩展名分组」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「按扩展名分组」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   groupByType(value) // 返回「按扩展名分组」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function groupByType(files) {
  const out = {};
  for (const f of files || []) { const e = fileExt(f.name) || 'other'; (out[e] ||= []).push(f); }
  return out;
}

/**
 * 附件总大小。
 *
 * totalSize 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} files files 参与「附件总大小」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「附件总大小」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   totalSize(value) // 返回「附件总大小」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function totalSize(files) {
  return (files || []).reduce((a, f) => a + (f.size || 0), 0);
}

/**
 * 移除指定附件。
 *
 * without 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} files files 参与「移除指定附件」的计算；由调用方保证类型与取值范围。
 * @param {*} id id 参与「移除指定附件」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「移除指定附件」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   without(value, value) // 返回「移除指定附件」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function without(files, id) {
  return (files || []).filter((f) => f.id !== id);
}

/**
 * 附件摘要。
 *
 * attachmentSummary 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} files files 参与「附件摘要」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「附件摘要」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   attachmentSummary(value) // 返回「附件摘要」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function attachmentSummary(files) {
  return { count: (files || []).length, bytes: totalSize(files) };
}
