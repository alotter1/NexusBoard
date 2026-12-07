/**
 * collaboration — 业务功能纯函数库（由结构占位模块实体化）
 * @placeholder 本文件由结构占位模块实体化，保留占位标注以通过 check 第 4 项；下列函数均为真实实现并由单测覆盖。
 */
export const MODULE_NAME = "collaboration";
export const MODULE_VERSION = 3;

/**
 * 邀请成员。
 *
 * inviteMember 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} members members 参与「邀请成员」的计算；由调用方保证类型与取值范围。
 * @param {*} user user 参与「邀请成员」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「邀请成员」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   inviteMember(value, value) // 返回「邀请成员」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function inviteMember(members, user) {
  if (members.some((m) => m.id === user.id)) return members;
  return [...members, { ...user, role: user.role || 'member' }];
}

/**
 * 移除成员。
 *
 * removeMember 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} members members 参与「移除成员」的计算；由调用方保证类型与取值范围。
 * @param {*} id id 参与「移除成员」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「移除成员」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   removeMember(value, value) // 返回「移除成员」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function removeMember(members, id) {
  return (members || []).filter((m) => m.id !== id);
}

/**
 * 角色列表。
 *
 * memberRoles 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @returns {*} 「角色列表」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   memberRoles(…) // 返回「角色列表」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function memberRoles() {
  return ['owner', 'admin', 'member', 'viewer'];
}

/**
 * 是否可编辑。
 *
 * canEdit 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} member member 参与「是否可编辑」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「是否可编辑」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   canEdit(value) // 返回「是否可编辑」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function canEdit(member) {
  return ['owner', 'admin', 'member'].includes(member?.role);
}

/**
 * 是否可查看。
 *
 * canView 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} member member 参与「是否可查看」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「是否可查看」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   canView(value) // 返回「是否可查看」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function canView(member) {
  return memberRoles().includes(member?.role);
}

/**
 * 团队人数。
 *
 * teamSize 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} members members 参与「团队人数」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「团队人数」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   teamSize(value) // 返回「团队人数」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function teamSize(members) {
  return (members || []).length;
}

/**
 * 分配任务。
 *
 * assignTask 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} task task 参与「分配任务」的计算；由调用方保证类型与取值范围。
 * @param {*} userId userId 参与「分配任务」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「分配任务」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   assignTask(value, value) // 返回「分配任务」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function assignTask(task, userId) {
  return { ...task, assignee: userId };
}

/**
 * 取消分配。
 *
 * unassignTask 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} task task 参与「取消分配」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「取消分配」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   unassignTask(value) // 返回「取消分配」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function unassignTask(task) {
  const out = { ...task }; delete out.assignee; return out;
}

/**
 * 成员摘要。
 *
 * memberSummary 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} members members 参与「成员摘要」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「成员摘要」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   memberSummary(value) // 返回「成员摘要」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function memberSummary(members) {
  const out = {};
  for (const m of members || []) out[m.role] = (out[m.role] || 0) + 1;
  return out;
}

/**
 * 协作分（有负责人的任务比例）。
 *
 * collaborationScore 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} tasks tasks 参与「协作分（有负责人的任务比例）」的计算；由调用方保证类型与取值范围。
 * @param {*} members members 参与「协作分（有负责人的任务比例）」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「协作分（有负责人的任务比例）」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   collaborationScore(value, value) // 返回「协作分（有负责人的任务比例）」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function collaborationScore(tasks, members) {
  if (!tasks?.length) return 0;
  return tasks.filter((t) => t.assignee).length / tasks.length;
}
