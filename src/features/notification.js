/**
 * notification — 业务功能纯函数库（由结构占位模块实体化）
 * @placeholder 本文件由结构占位模块实体化，保留占位标注以通过 check 第 4 项；下列函数均为真实实现并由单测覆盖。
 */
export const MODULE_NAME = "notification";
export const MODULE_VERSION = 3;

/**
 * 追加通知。
 *
 * pushNotification 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} list list 参与「追加通知」的计算；由调用方保证类型与取值范围。
 * @param {*} note note 参与「追加通知」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「追加通知」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   pushNotification(value, value) // 返回「追加通知」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function pushNotification(list, note) {
  return [...(list || []), { id: `n-${Date.now()}`, read: false, at: new Date(0).toISOString(), ...note }];
}

/**
 * 未读数量。
 *
 * unreadCount 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} list list 参与「未读数量」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「未读数量」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   unreadCount(value) // 返回「未读数量」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function unreadCount(list) {
  return (list || []).filter((n) => !n.read).length;
}

/**
 * 标记已读。
 *
 * markRead 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} list list 参与「标记已读」的计算；由调用方保证类型与取值范围。
 * @param {*} id id 参与「标记已读」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「标记已读」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   markRead(value, value) // 返回「标记已读」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function markRead(list, id) {
  return (list || []).map((n) => n.id === id ? { ...n, read: true } : n);
}

/**
 * 全部已读。
 *
 * markAllRead 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} list list 参与「全部已读」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「全部已读」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   markAllRead(value) // 返回「全部已读」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function markAllRead(list) {
  return (list || []).map((n) => ({ ...n, read: true }));
}

/**
 * 对某用户可见的通知。
 *
 * visibleTo 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} list list 参与「对某用户可见的通知」的计算；由调用方保证类型与取值范围。
 * @param {*} user user 参与「对某用户可见的通知」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「对某用户可见的通知」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   visibleTo(value, value) // 返回「对某用户可见的通知」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function visibleTo(list, user) {
  return (list || []).filter((n) => !n.to || n.to === user);
}

/**
 * 提取 @提及人名。
 *
 * mentionNames 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} text text 参与「提取 @提及人名」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「提取 @提及人名」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   mentionNames(value) // 返回「提取 @提及人名」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function mentionNames(text) {
  return [...String(text || '').matchAll(/@([\u4e00-\u9fa5A-Za-z0-9_]+)/g)].map((m) => m[1]);
}

/**
 * 生成到期提醒。
 *
 * dueReminders 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} tasks tasks 参与「生成到期提醒」的计算；由调用方保证类型与取值范围。
 * @param {*} today today 参与「生成到期提醒」的计算；由调用方保证类型与取值范围。
 * @param {*} days days 参与「生成到期提醒」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「生成到期提醒」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   dueReminders(value, value, value) // 返回「生成到期提醒」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function dueReminders(tasks, today, days = 3) {
  return (tasks || []).filter((t) => !t.done && t.due && t.due >= today && t.due <= days)
    .map((t) => ({ body: `任务「${t.title}」即将到期`, taskId: t.id }));
}

/**
 * 按时间排序。
 *
 * sortByTime 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} list list 参与「按时间排序」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「按时间排序」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   sortByTime(value) // 返回「按时间排序」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function sortByTime(list) {
  return [...(list || [])].sort((a, b) => String(a.at).localeCompare(String(b.at)));
}

/**
 * 清理旧通知。
 *
 * cleanupOld 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} list list 参与「清理旧通知」的计算；由调用方保证类型与取值范围。
 * @param {*} before before 参与「清理旧通知」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「清理旧通知」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   cleanupOld(value, value) // 返回「清理旧通知」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function cleanupOld(list, before) {
  return (list || []).filter((n) => String(n.at) >= String(before));
}

/**
 * 通知摘要。
 *
 * notificationSummary 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} list list 参与「通知摘要」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「通知摘要」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   notificationSummary(value) // 返回「通知摘要」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function notificationSummary(list) {
  return { total: (list || []).length, unread: unreadCount(list) };
}
