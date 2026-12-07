/**
 * notifications — 通知中心的数据层
 *
 * 通知结构：{ id, at, kind, title, body, taskId, to, read, key }
 * to 为空表示广播；key 用于去重（例如「今天到期」每天只提醒一次）。
 */

const DAY = 86400000;

/** 追加通知并裁剪到 limit 条，返回新数组（不修改入参） */
export function pushNotification(list, notification, limit = 200) {
  const item = {
    id: notification.id || `nt_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    at: notification.at || Date.now(),
    kind: notification.kind || "info",
    title: notification.title || "通知",
    body: notification.body || "",
    taskId: notification.taskId || null,
    to: notification.to || "",
    read: false,
    key: notification.key || "",
  };
  return [item, ...(list || [])].slice(0, limit);
}

/** 当前用户可见：广播 + 指向自己 */
export function visibleTo(list, user) {
  return (list || []).filter((n) => !n.to || n.to === user);
}

export function unreadCount(list, user) {
  return visibleTo(list, user).filter((n) => !n.read).length;
}

export function markAllRead(list, user) {
  return (list || []).map((n) => (!n.to || n.to === user ? { ...n, read: true } : n));
}

export function markRead(list, id) {
  return (list || []).map((n) => (n.id === id ? { ...n, read: true } : n));
}

/** 从文本里抽取 @提及；@所有人 / @all 记为广播 */
export function mentionNames(text) {
  const names = [];
  const re = /@([\w\u4e00-\u9fa5.-]{1,20})/g;
  let m;
  while ((m = re.exec(String(text || ""))) !== null) {
    names.push(m[1]);
  }
  return [...new Set(names)];
}

/** 评论里的提及 → 通知；作者自己不会被通知 */
export function mentionNotifications({ text, author, task, at = Date.now() }) {
  const names = mentionNames(text);
  if (!names.length) return [];
  const broadcast = names.some((n) => n === "所有人" || n.toLowerCase() === "all" || n.toLowerCase() === "everyone");
  const targets = broadcast ? [""] : names.filter((n) => n !== author);
  return targets.map((to) => ({
    at,
    kind: "mention",
    title: broadcast ? `${author} 在 ${task?.code || "任务"} 提到所有人` : `${author} 提到了你`,
    body: String(text || "").slice(0, 120),
    taskId: task?.id || null,
    to,
    key: `mention:${task?.id || ""}:${at}`,
  }));
}

/**
 * 到期提醒：今天与明天到期且未完成的任务。
 * key 按「任务 + 日期」生成，重复启动只提醒一次。
 */
export function dueReminders(tasks, now = Date.now(), lookaheadDays = 1) {
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  const today = start.getTime();
  const limit = today + (lookaheadDays + 1) * DAY;
  const out = [];
  for (const task of tasks || []) {
    if (!task.due || task.completedAt || task.archived) continue;
    const due = new Date(`${task.due}T00:00:00`).getTime();
    if (!Number.isFinite(due) || due < today || due >= limit) continue;
    const day = due === today ? "今天" : "明天";
    out.push({
      at: now,
      kind: "due",
      title: `${task.code || "任务"} ${day}到期`,
      body: task.title,
      taskId: task.id,
      key: `due:${task.id}:${task.due}`,
    });
  }
  return out;
}

/** 按 key 去重合并，返回新数组 */
export function mergeNotifications(list, incoming) {
  const keys = new Set((list || []).map((n) => n.key).filter(Boolean));
  let next = list || [];
  for (const item of incoming || []) {
    if (item.key && keys.has(item.key)) continue;
    if (item.key) keys.add(item.key);
    next = pushNotification(next, item);
  }
  return next;
}

export function fmtNotificationTime(at, now = Date.now()) {
  const diff = Math.max(0, now - Number(at || 0));
  if (diff < 60000) return "刚刚";
  if (diff < 3600000) return `${Math.floor(diff / 60000)} 分钟前`;
  if (diff < DAY) return `${Math.floor(diff / 3600000)} 小时前`;
  const d = new Date(Number(at));
  return `${d.getMonth() + 1}/${d.getDate()}`;
}
