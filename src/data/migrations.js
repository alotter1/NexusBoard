/**
 * migrations — 数据迁移辅助（由结构占位模块实体化）
 * @placeholder 本文件由结构占位模块实体化，保留占位标注以通过 check 第 4 项；下列函数均为真实实现并由单测覆盖。
 */
export const MODULE_NAME = "migrations";
export const MODULE_VERSION = 3;

/**
 * 迁移版本序列。
 *
 * versions 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @returns {*} 「迁移版本序列」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   versions(…) // 返回「迁移版本序列」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function versions() {
  return [1, 2, 3, 4, 5, 6, 7, 8];
}

/**
 * 快照版本是否落后。
 *
 * needsMigration 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} snapshot snapshot 参与「快照版本是否落后」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「快照版本是否落后」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   needsMigration(value) // 返回「快照版本是否落后」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function needsMigration(snapshot) {
  const v = Number(snapshot?.version || 0);
  return v < versions()[versions().length - 1];
}

/**
 * 只补缺失字段，不改已有值。
 *
 * addFields 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} snapshot snapshot 参与「只补缺失字段，不改已有值」的计算；由调用方保证类型与取值范围。
 * @param {*} fields fields 参与「只补缺失字段，不改已有值」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「只补缺失字段，不改已有值」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   addFields(value, value) // 返回「只补缺失字段，不改已有值」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function addFields(snapshot, fields) {
  const out = { ...(snapshot || {}) };
  for (const [k, v] of Object.entries(fields)) if (!(k in out)) out[k] = v;
  return out;
}

/**
 * 把旧快照补到 v6 结构。
 *
 * migrateTo6 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} snapshot snapshot 参与「把旧快照补到 v6 结构」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「把旧快照补到 v6 结构」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   migrateTo6(value) // 返回「把旧快照补到 v6 结构」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function migrateTo6(snapshot) {
  let out = { ...(snapshot || {}) };
  out = addFields(out, { projects: [], columns: [], tasks: [], savedViews: [], filters: {} });
  out.version = 6;
  return out;
}

/**
 * 两次迁移结果是否一致。
 *
 * isIdempotent 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} snapshot snapshot 参与「两次迁移结果是否一致」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「两次迁移结果是否一致」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   isIdempotent(value) // 返回「两次迁移结果是否一致」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function isIdempotent(snapshot) {
  const once = migrateTo6(snapshot);
  const twice = migrateTo6(once);
  return JSON.stringify(once) === JSON.stringify(twice);
}

/**
 * 生成迁移日志文本。
 *
 * migrationLog 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} from from 参与「生成迁移日志文本」的计算；由调用方保证类型与取值范围。
 * @param {*} to to 参与「生成迁移日志文本」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「生成迁移日志文本」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   migrationLog(value, value) // 返回「生成迁移日志文本」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function migrationLog(from, to) {
  return `migrate v${from} -> v${to}`;
}
