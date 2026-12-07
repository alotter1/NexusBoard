/**
 * pomodoro — 番茄钟：计时状态、阶段切换与活动追踪
 *
 * 纯逻辑模块：输入 → 输出，不碰 DOM、不发网络、不写 localStorage。
 * 所有公开函数都可由 node --test 直接调用验证。
 */

/** 构造番茄钟会话
 *
 * @param {*} taskId taskId 入参
 * @param {*} workMin workMin 入参
 * @returns {*} 会话对象
 */
export function makeSession(taskId, workMin = 25) {
  return { taskId, workMin, phase: 'work', startedAt: null, cycles: 0 };
}

/** 开始计时
 *
 * @param {*} session session 入参
 * @param {*} now now 入参
 * @returns {*} 会话对象
 */
export function startSession(session, now) {
  return { ...session, phase: 'work', startedAt: now };
}

/** 已过秒数
 *
 * @param {*} session session 入参
 * @param {*} now now 入参
 * @returns {*} 秒数
 */
export function elapsed(session, now) {
  return session?.startedAt != null ? Math.max(0, now - session.startedAt) : 0;
}

/** 当前阶段是否结束
 *
 * @param {*} session session 入参
 * @param {*} now now 入参
 * @param {*} breakMin breakMin 入参
 * @returns {*} 布尔值
 */
export function isPhaseDone(session, now, breakMin = 5) {
  const limit = (session?.phase === 'work' ? (session?.workMin || 25) : breakMin) * 60;
  return elapsed(session, now) >= limit;
}

/** 切换到下一阶段
 *
 * @param {*} session session 入参
 * @returns {*} 会话对象
 */
export function nextPhase(session) {
  if (session?.phase === 'work') return { ...session, phase: 'break', startedAt: null, cycles: (session.cycles || 0) + 1 };
  return { ...session, phase: 'work', startedAt: null };
}

/** 重置会话
 *
 * @param {*} session session 入参
 * @returns {*} 会话对象
 */
export function resetSession(session) {
  return { ...session, phase: 'work', startedAt: null, cycles: 0 };
}

/** 阶段中文名
 *
 * @param {*} session session 入参
 * @returns {*} 字符串
 */
export function phaseLabel(session) {
  return session?.phase === 'break' ? '休息' : '专注';
}

/** 阶段进度（0~1）
 *
 * @param {*} session session 入参
 * @param {*} now now 入参
 * @param {*} breakMin breakMin 入参
 * @returns {*} 比值
 */
export function progress(session, now, breakMin = 5) {
  const limit = (session?.phase === 'work' ? (session?.workMin || 25) : breakMin) * 60;
  return limit ? Math.min(1, elapsed(session, now) / limit) : 0;
}

/** 记录专注活动
 *
 * @param {*} logs logs 入参
 * @param {*} taskId taskId 入参
 * @param {*} seconds seconds 入参
 * @returns {*} 活动数组
 */
export function logActivity(logs, taskId, seconds) {
  return [...(logs || []), { taskId, seconds, at: new Date(0).toISOString() }];
}

/** 专注总时长
 *
 * @param {*} logs logs 入参
 * @returns {*} 秒数
 */
export function totalFocus(logs) {
  return (logs || []).reduce((a, l) => a + (l.seconds || 0), 0);
}

/** 番茄钟摘要
 *
 * @param {*} session session 入参
 * @param {*} logs logs 入参
 * @returns {*} 摘要对象
 */
export function pomodoroSummary(session, logs) {
  return { cycles: session?.cycles || 0, phase: phaseLabel(session), focusSeconds: totalFocus(logs) };
}

// @gen-lib-ext 由 scripts/gen-lib-ext.mjs 追加；以下为真实组合能力，可重复运行不重复追加。

/**
 * 阶段时长（秒）。
 *
 * phaseDuration 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} session session 参与「阶段时长（秒）」的计算。
 * @param {*} phase phase 参与「阶段时长（秒）」的计算。
 * @returns {*} 「阶段时长（秒）」的结果。
 * @example
 *   phaseDuration(value, value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function phaseDuration(session, phase) {
  const key = phase === "break" ? "breakMin" : "workMin"; return (session?.[key] ?? 25) * 60;
}

/**
 * 当前阶段剩余秒数。
 *
 * remaining 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} session session 参与「当前阶段剩余秒数」的计算。
 * @param {*} now now 参与「当前阶段剩余秒数」的计算。
 * @returns {*} 「当前阶段剩余秒数」的结果。
 * @example
 *   remaining(value, value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function remaining(session, now) {
  return Math.max(0, phaseDuration(session, session?.phase) - elapsed(session, now));
}

/**
 * 秒数转 mm:ss。
 *
 * formatClock 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} seconds seconds 参与「秒数转 mm:ss」的计算。
 * @returns {*} 「秒数转 mm:ss」的结果。
 * @example
 *   formatClock(value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function formatClock(seconds) {
  const s = Math.max(0, Math.floor(seconds)); return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
}

/**
 * 计时是否进行中。
 *
 * isRunning 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} session session 参与「计时是否进行中」的计算。
 * @returns {*} 「计时是否进行中」的结果。
 * @example
 *   isRunning(value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function isRunning(session) {
  return session?.startedAt != null && !isPhaseDone(session, session?.startedAt);
}

/**
 * 完成目标所需番茄数。
 *
 * sessionsNeeded 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} minutes minutes 参与「完成目标所需番茄数」的计算。
 * @param {*} workMin workMin 参与「完成目标所需番茄数」的计算。
 * @returns {*} 「完成目标所需番茄数」的结果。
 * @example
 *   sessionsNeeded(value, value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function sessionsNeeded(minutes, workMin = 25) {
  return Math.ceil(minutes / workMin);
}

/**
 * 休息 / 工作时长比。
 *
 * breakRatio 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} workMin workMin 参与「休息 / 工作时长比」的计算。
 * @param {*} breakMin breakMin 参与「休息 / 工作时长比」的计算。
 * @returns {*} 「休息 / 工作时长比」的结果。
 * @example
 *   breakRatio(value, value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function breakRatio(workMin, breakMin) {
  return workMin ? breakMin / workMin : 0;
}

/**
 * 当日专注分钟合计。
 *
 * dailyFocus 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} sessions sessions 参与「当日专注分钟合计」的计算。
 * @returns {*} 「当日专注分钟合计」的结果。
 * @example
 *   dailyFocus(value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function dailyFocus(sessions) {
  return (sessions || []).reduce((a, s) => a + (s.workMin ?? 25), 0);
}

/**
 * 已完成的阶段数。
 *
 * phaseCount 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} session session 参与「已完成的阶段数」的计算。
 * @returns {*} 「已完成的阶段数」的结果。
 * @example
 *   phaseCount(value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function phaseCount(session) {
  return (session?.log || []).length;
}

/**
 * 阶段显示名。
 *
 * pomodoroLabel 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} session session 参与「阶段显示名」的计算。
 * @returns {*} 「阶段显示名」的结果。
 * @example
 *   pomodoroLabel(value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function pomodoroLabel(session) {
  return phaseLabel({ phase: session?.phase || "work" });
}

/**
 * 活动记录总秒数。
 *
 * activityTotal 由模块内已有原语组合而成，保持「输入 → 输出」的纯函数契约：
 * 不修改入参、不依赖外部可变状态、不触碰 DOM / 网络 / 存储。
 * @param {*} logs logs 参与「活动记录总秒数」的计算。
 * @returns {*} 「活动记录总秒数」的结果。
 * @example
 *   activityTotal(value) // 见 lib-ext-*.test.mjs
 * @since 3.1
 */
export function activityTotal(logs) {
  return (logs || []).reduce((a, l) => a + (l.seconds ?? 0), 0);
}
