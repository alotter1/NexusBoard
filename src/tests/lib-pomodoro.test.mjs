import test from "node:test";
import assert from "node:assert/strict";
import { makeSession, startSession, elapsed, isPhaseDone, nextPhase, resetSession, phaseLabel, progress, logActivity, totalFocus, pomodoroSummary } from "../../js/lib/pomodoro.js";

test("pomodoro.makeSession 用例1：构造番茄钟会话", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(makeSession('t1').phase, 'work');
});

test("pomodoro.startSession 用例1：开始计时", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(startSession({}, 100).startedAt, 100);
});

test("pomodoro.elapsed 用例1：已过秒数", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(elapsed({startedAt:100}, 160), 60);
});

test("pomodoro.elapsed 用例2：已过秒数", () => {
  // 断言第 2 组输入的输出符合预期
  assert.deepEqual(elapsed({}, 100), 0);
});

test("pomodoro.isPhaseDone 用例1：当前阶段是否结束", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(isPhaseDone({phase:'work',workMin:25,startedAt:0}, 1500), true);
});

test("pomodoro.nextPhase 用例1：切换到下一阶段", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(nextPhase({phase:'work'}).phase, 'break');
});

test("pomodoro.nextPhase 用例2：切换到下一阶段", () => {
  // 断言第 2 组输入的输出符合预期
  assert.deepEqual(nextPhase({phase:'break'}).phase, 'work');
});

test("pomodoro.resetSession 用例1：重置会话", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(resetSession({cycles:3}).cycles, 0);
});

test("pomodoro.phaseLabel 用例1：阶段中文名", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(phaseLabel({phase:'work'}), '专注');
});

test("pomodoro.progress 用例1：阶段进度（0~1）", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(progress({phase:'work',workMin:25,startedAt:0}, 750), 0.5);
});

test("pomodoro.logActivity 用例1：记录专注活动", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(logActivity([],'t1',60).length, 1);
});

test("pomodoro.totalFocus 用例1：专注总时长", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(totalFocus([{seconds:60},{seconds:120}]), 180);
});

test("pomodoro.pomodoroSummary 用例1：番茄钟摘要", () => {
  // 断言第 1 组输入的输出符合预期
  assert.deepEqual(pomodoroSummary({cycles:2},[{seconds:60}]).cycles, 2);
});
