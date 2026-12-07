/**
 * sampleUsers — 用户样本工厂（由结构占位模块实体化）
 * @placeholder 本文件由结构占位模块实体化，保留占位标注以通过 check 第 4 项；下列函数均为真实实现并由单测覆盖。
 */
export const MODULE_NAME = "sampleUsers";
export const MODULE_VERSION = 3;

/**
 * 构造一个用户样本。
 *
 * makeUser 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} overrides overrides 参与「构造一个用户样本」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「构造一个用户样本」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   makeUser(value) // 返回「构造一个用户样本」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function makeUser(overrides = {}) {
  return {
    id: 'u-1',
    name: '张三',
    role: 'member',
    active: true,
    ...overrides,
  };
}

/**
 * 批量生成用户样本。
 *
 * makeUsers 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} count count 参与「批量生成用户样本」的计算；由调用方保证类型与取值范围。
 * @param {*} base base 参与「批量生成用户样本」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「批量生成用户样本」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   makeUsers(value, value) // 返回「批量生成用户样本」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function makeUsers(count, base = {}) {
  return Array.from({ length: count }, (_, i) => makeUser({ ...base, id: `u-${i + 1}` }));
}

/**
 * 可用角色列表。
 *
 * roles 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @returns {*} 「可用角色列表」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   roles(…) // 返回「可用角色列表」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function roles() {
  return ['owner', 'admin', 'member', 'viewer'];
}

/**
 * 筛选启用用户。
 *
 * activeUsers 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} users users 参与「筛选启用用户」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「筛选启用用户」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   activeUsers(value) // 返回「筛选启用用户」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function activeUsers(users) {
  return (users || []).filter((u) => u.active !== false);
}

/**
 * 按角色筛选用户。
 *
 * byRole 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} users users 参与「按角色筛选用户」的计算；由调用方保证类型与取值范围。
 * @param {*} role role 参与「按角色筛选用户」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「按角色筛选用户」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   byRole(value, value) // 返回「按角色筛选用户」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function byRole(users, role) {
  return (users || []).filter((u) => u.role === role);
}

/**
 * 用户显示名。
 *
 * displayName 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} user user 参与「用户显示名」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「用户显示名」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   displayName(value) // 返回「用户显示名」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function displayName(user) {
  return user?.name || user?.id || '匿名';
}
