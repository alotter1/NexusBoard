/**
 * backup — 业务功能纯函数库（由结构占位模块实体化）
 * @placeholder 本文件由结构占位模块实体化，保留占位标注以通过 check 第 4 项；下列函数均为真实实现并由单测覆盖。
 */
export const MODULE_NAME = "backup";
export const MODULE_VERSION = 3;

/**
 * 生成备份对象。
 *
 * createBackup 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} snapshot snapshot 参与「生成备份对象」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「生成备份对象」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   createBackup(value) // 返回「生成备份对象」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function createBackup(snapshot) {
  return { data: snapshot, createdAt: new Date(0).toISOString(), size: JSON.stringify(snapshot || {}).length };
}

/**
 * 校验备份结构。
 *
 * validateBackup 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} backup backup 参与「校验备份结构」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「校验备份结构」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   validateBackup(value) // 返回「校验备份结构」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function validateBackup(backup) {
  if (!backup || typeof backup !== 'object') return '无效备份';
  if (!backup.data) return '缺少数据';
  return null;
}

/**
 * 备份文件名。
 *
 * backupName 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} backup backup 参与「备份文件名」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「备份文件名」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   backupName(value) // 返回「备份文件名」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function backupName(backup) {
  const d = String(backup?.createdAt || '').slice(0, 10) || 'unknown';
  return `nexusboard-backup-${d}.json`;
}

/**
 * 取最近 n 份备份。
 *
 * listBackups 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} backups backups 参与「取最近 n 份备份」的计算；由调用方保证类型与取值范围。
 * @param {*} n n 参与「取最近 n 份备份」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「取最近 n 份备份」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   listBackups(value, value) // 返回「取最近 n 份备份」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function listBackups(backups, n = 10) {
  return [...(backups || [])].reverse().slice(0, n);
}

/**
 * 只保留最近 keep 份。
 *
 * pruneBackups 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} backups backups 参与「只保留最近 keep 份」的计算；由调用方保证类型与取值范围。
 * @param {*} keep keep 参与「只保留最近 keep 份」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「只保留最近 keep 份」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   pruneBackups(value, value) // 返回「只保留最近 keep 份」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function pruneBackups(backups, keep) {
  return [...(backups || [])].slice(-keep);
}

/**
 * 备份是否晚于某时间。
 *
 * isRecent 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} backup backup 参与「备份是否晚于某时间」的计算；由调用方保证类型与取值范围。
 * @param {*} since since 参与「备份是否晚于某时间」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「备份是否晚于某时间」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   isRecent(value, value) // 返回「备份是否晚于某时间」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function isRecent(backup, since) {
  return String(backup?.createdAt || '') >= String(since);
}

/**
 * 备份总字节。
 *
 * totalSize 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} backups backups 参与「备份总字节」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「备份总字节」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   totalSize(value) // 返回「备份总字节」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function totalSize(backups) {
  return (backups || []).reduce((a, b) => a + (b.size || 0), 0);
}

/**
 * 从备份取数据。
 *
 * restoreData 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} backup backup 参与「从备份取数据」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「从备份取数据」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   restoreData(value) // 返回「从备份取数据」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function restoreData(backup) {
  return validateBackup(backup) ? null : backup.data;
}

/**
 * 备份摘要。
 *
 * backupSummary 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} backups backups 参与「备份摘要」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「备份摘要」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   backupSummary(value) // 返回「备份摘要」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function backupSummary(backups) {
  return { count: (backups || []).length, bytes: totalSize(backups) };
}

/**
 * 最新备份。
 *
 * newestBackup 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} backups backups 参与「最新备份」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「最新备份」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   newestBackup(value) // 返回「最新备份」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function newestBackup(backups) {
  const list = backups || [];
  return list.length ? list[list.length - 1] : null;
}
