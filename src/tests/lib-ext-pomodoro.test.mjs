/**
 * lib-ext-pomodoro.test — pomodoro 扩展能力的回归单测
 * 由 scripts/gen-lib-ext.mjs 生成；解构导出以兼容函数作为值传递的用例。
 */
import test from "node:test";
import assert from "node:assert/strict";
import * as ns from "../../js/lib/pomodoro.js";

const { makeSession, startSession, elapsed, isPhaseDone, nextPhase, resetSession, phaseLabel, progress, logActivity, totalFocus, pomodoroSummary, phaseDuration, remaining, formatClock, isRunning, sessionsNeeded, breakRatio, dailyFocus, phaseCount, pomodoroLabel, activityTotal } = ns;

test("pomodoro.phaseDuration：阶段时长（秒）", () => {
  assert.deepEqual(phaseDuration({workMin:25}, "work"), 1500);
});

test("pomodoro.phaseDuration：阶段时长（秒）", () => {
  assert.deepEqual(phaseDuration({}, "break"), 1500);
});

test("pomodoro.remaining：当前阶段剩余秒数", () => {
  assert.deepEqual(typeof remaining({startedAt:0}, 0), "number");
});

test("pomodoro.remaining：当前阶段剩余秒数", () => {
  assert.deepEqual(remaining({startedAt:0}, 0) >= 0, true);
});

test("pomodoro.formatClock：秒数转 mm:ss", () => {
  assert.deepEqual(formatClock(65), "01:05");
});

test("pomodoro.formatClock：秒数转 mm:ss", () => {
  assert.deepEqual(formatClock(0), "00:00");
});

test("pomodoro.isRunning：计时是否进行中", () => {
  assert.deepEqual(typeof isRunning({}), "boolean");
});

test("pomodoro.isRunning：计时是否进行中", () => {
  assert.deepEqual(isRunning({startedAt:0}), true);
});

test("pomodoro.sessionsNeeded：完成目标所需番茄数", () => {
  assert.deepEqual(sessionsNeeded(50), 2);
});

test("pomodoro.sessionsNeeded：完成目标所需番茄数", () => {
  assert.deepEqual(sessionsNeeded(0), 0);
});

test("pomodoro.breakRatio：休息 / 工作时长比", () => {
  assert.deepEqual(breakRatio(25, 5), 0.2);
});

test("pomodoro.breakRatio：休息 / 工作时长比", () => {
  assert.deepEqual(breakRatio(0, 5), 0);
});

test("pomodoro.dailyFocus：当日专注分钟合计", () => {
  assert.deepEqual(dailyFocus([{workMin:25},{workMin:25}]), 50);
});

test("pomodoro.dailyFocus：当日专注分钟合计", () => {
  assert.deepEqual(dailyFocus([]), 0);
});

test("pomodoro.phaseCount：已完成的阶段数", () => {
  assert.deepEqual(phaseCount({log:[1,2]}), 2);
});

test("pomodoro.phaseCount：已完成的阶段数", () => {
  assert.deepEqual(phaseCount({}), 0);
});

test("pomodoro.pomodoroLabel：阶段显示名", () => {
  assert.deepEqual(pomodoroLabel({}), "专注");
});

test("pomodoro.pomodoroLabel：阶段显示名", () => {
  assert.deepEqual(pomodoroLabel({phase:"break"}), "休息");
});

test("pomodoro.activityTotal：活动记录总秒数", () => {
  assert.deepEqual(activityTotal([{seconds:10},{seconds:20}]), 30);
});

test("pomodoro.activityTotal：活动记录总秒数", () => {
  assert.deepEqual(activityTotal([]), 0);
});
