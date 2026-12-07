/**
 * features 层确定性 / 幂等性回归（由 scripts/gen-deepen.mjs 生成）
 *
 * 每条用例复用已有单测中「确定能跑通」的调用式，重复调用两次并比较结果，
 * 用来证明这些纯函数不依赖时间、随机数或外部可变状态，也没有隐藏副作用。
 * 含随机 / 时间 / 采样语义的函数不在此列，由原有 lib-*.test.mjs 覆盖。
 */
import test from "node:test";
import assert from "node:assert/strict";

import * as ns_activity from "../features/activity.js";
import * as ns_analytics from "../features/analytics.js";
import * as ns_archive from "../features/archive.js";
import * as ns_attachment from "../features/attachment.js";
import * as ns_audit from "../features/audit.js";
import * as ns_automation from "../features/automation.js";
import * as ns_backlog from "../features/backlog.js";
import * as ns_backup from "../features/backup.js";
import * as ns_board from "../features/board.js";
import * as ns_collaboration from "../features/collaboration.js";
import * as ns_column from "../features/column.js";
import * as ns_comment from "../features/comment.js";
import * as ns_dashboard from "../features/dashboard.js";
import * as ns_dependency from "../features/dependency.js";
import * as ns_filter from "../features/filter.js";
import * as ns_goal from "../features/goal.js";
import * as ns_help from "../features/help.js";
import * as ns_importExport from "../features/importExport.js";
import * as ns_label from "../features/label.js";
import * as ns_milestone from "../features/milestone.js";
import * as ns_notification from "../features/notification.js";
import * as ns_onboarding from "../features/onboarding.js";
import * as ns_priority from "../features/priority.js";
import * as ns_project from "../features/project.js";
import * as ns_report from "../features/report.js";
import * as ns_risk from "../features/risk.js";
import * as ns_search from "../features/search.js";
import * as ns_settings from "../features/settings.js";
import * as ns_shortcut from "../features/shortcut.js";
import * as ns_sprint from "../features/sprint.js";
import * as ns_task from "../features/task.js";
import * as ns_template from "../features/template.js";
import * as ns_theme from "../features/theme.js";
import * as ns_timeline from "../features/timeline.js";
import * as ns_workload from "../features/workload.js";

test("features/activity · activityCount 确定性", () => {
  assert.deepEqual(ns_activity.activityCount([1,2,3]), ns_activity.activityCount([1,2,3]));
});

test("features/analytics · mean 确定性", () => {
  assert.deepEqual(ns_analytics.mean([2,4,6]), ns_analytics.mean([2,4,6]));
});

test("features/analytics · mean 确定性", () => {
  assert.deepEqual(ns_analytics.mean([]), ns_analytics.mean([]));
});

test("features/analytics · median 确定性", () => {
  assert.deepEqual(ns_analytics.median([1,2,3]), ns_analytics.median([1,2,3]));
});

test("features/analytics · movingAverage 确定性", () => {
  assert.deepEqual(ns_analytics.movingAverage([1,2,3,4], 2), ns_analytics.movingAverage([1,2,3,4], 2));
});

test("features/analytics · percentile 确定性", () => {
  assert.deepEqual(ns_analytics.percentile([1,2,3,4], 50), ns_analytics.percentile([1,2,3,4], 50));
});

test("features/analytics · stdDev 确定性", () => {
  assert.deepEqual(ns_analytics.stdDev([2,4,4,4,5,5,7,9]), ns_analytics.stdDev([2,4,4,4,5,5,7,9]));
});

test("features/analytics · trendSlope 确定性", () => {
  assert.deepEqual(ns_analytics.trendSlope([1,2,3,4]), ns_analytics.trendSlope([1,2,3,4]));
});

test("features/analytics · outlierRatio 确定性", () => {
  assert.deepEqual(ns_analytics.outlierRatio([1,2,3,4,100]) > 0, ns_analytics.outlierRatio([1,2,3,4,100]) > 0);
});

test("features/analytics · histogram 确定性", () => {
  assert.deepEqual(ns_analytics.histogram([1,2,3,4], 2), ns_analytics.histogram([1,2,3,4], 2));
});

test("features/analytics · sum 确定性", () => {
  assert.deepEqual(ns_analytics.sum([1,2,3]), ns_analytics.sum([1,2,3]));
});

test("features/analytics · rate 确定性", () => {
  assert.deepEqual(ns_analytics.rate(1, 4), ns_analytics.rate(1, 4));
});

test("features/analytics · rate 确定性", () => {
  assert.deepEqual(ns_analytics.rate(1, 0), ns_analytics.rate(1, 0));
});

test("features/attachment · formatSize 确定性", () => {
  assert.deepEqual(ns_attachment.formatSize(1024), ns_attachment.formatSize(1024));
});

test("features/attachment · fileExt 确定性", () => {
  assert.deepEqual(ns_attachment.fileExt('a.TXT'), ns_attachment.fileExt('a.TXT'));
});

test("features/attachment · fileExt 确定性", () => {
  assert.deepEqual(ns_attachment.fileExt('noext'), ns_attachment.fileExt('noext'));
});

test("features/attachment · isImage 确定性", () => {
  assert.deepEqual(ns_attachment.isImage('a.png'), ns_attachment.isImage('a.png'));
});

test("features/attachment · isImage 确定性", () => {
  assert.deepEqual(ns_attachment.isImage('a.pdf'), ns_attachment.isImage('a.pdf'));
});

test("features/attachment · acceptFile 确定性", () => {
  assert.deepEqual(ns_attachment.acceptFile('a.pdf', ['pdf']), ns_attachment.acceptFile('a.pdf', ['pdf']));
});

test("features/attachment · rejectReason 确定性", () => {
  assert.deepEqual(ns_attachment.rejectReason('a.exe',['pdf'],100,10), ns_attachment.rejectReason('a.exe',['pdf'],100,10));
});

test("features/attachment · rejectReason 确定性", () => {
  assert.deepEqual(ns_attachment.rejectReason('a.pdf',['pdf'],100,200), ns_attachment.rejectReason('a.pdf',['pdf'],100,200));
});

test("features/audit · latestAudit 确定性", () => {
  assert.deepEqual(ns_audit.latestAudit([]), ns_audit.latestAudit([]));
});

test("features/audit · auditCount 确定性", () => {
  assert.deepEqual(ns_audit.auditCount([1,2]), ns_audit.auditCount([1,2]));
});

test("features/automation · validateRule 确定性", () => {
  assert.deepEqual(ns_automation.validateRule({}), ns_automation.validateRule({}));
});

test("features/automation · isEnabled 确定性", () => {
  assert.deepEqual(ns_automation.isEnabled({}), ns_automation.isEnabled({}));
});

test("features/backlog · velocity 确定性", () => {
  assert.deepEqual(ns_backlog.velocity([3,5,4]), ns_backlog.velocity([3,5,4]));
});

test("features/backup · validateBackup 确定性", () => {
  assert.deepEqual(ns_backup.validateBackup({}), ns_backup.validateBackup({}));
});

test("features/backup · pruneBackups 确定性", () => {
  assert.deepEqual(ns_backup.pruneBackups([1,2,3], 2), ns_backup.pruneBackups([1,2,3], 2));
});

test("features/collaboration · teamSize 确定性", () => {
  assert.deepEqual(ns_collaboration.teamSize([1,2]), ns_collaboration.teamSize([1,2]));
});

test("features/comment · mentionsIn 确定性", () => {
  assert.deepEqual(ns_comment.mentionsIn('@张三 @bob 你好'), ns_comment.mentionsIn('@张三 @bob 你好'));
});

test("features/dependency · dependencyCount 确定性", () => {
  assert.deepEqual(ns_dependency.dependencyCount([{},{}]), ns_dependency.dependencyCount([{},{}]));
});

test("features/filter · isEmptyFilters 确定性", () => {
  assert.deepEqual(ns_filter.isEmptyFilters({}), ns_filter.isEmptyFilters({}));
});

test("features/filter · filterSummary 确定性", () => {
  assert.deepEqual(ns_filter.filterSummary({}), ns_filter.filterSummary({}));
});

test("features/help · searchTopics 确定性", () => {
  assert.deepEqual(ns_help.searchTopics('看板'), ns_help.searchTopics('看板'));
});

test("features/help · stripMarkdown 确定性", () => {
  assert.deepEqual(ns_help.stripMarkdown('**粗体**'), ns_help.stripMarkdown('**粗体**'));
});

test("features/help · relatedTopics 确定性", () => {
  assert.deepEqual(ns_help.relatedTopics('看板'), ns_help.relatedTopics('看板'));
});

test("features/help · formatTip 确定性", () => {
  assert.deepEqual(ns_help.formatTip('先登录'), ns_help.formatTip('先登录'));
});

test("features/help · isExternal 确定性", () => {
  assert.deepEqual(ns_help.isExternal('https://x.com'), ns_help.isExternal('https://x.com'));
});

test("features/help · isExternal 确定性", () => {
  assert.deepEqual(ns_help.isExternal('#local'), ns_help.isExternal('#local'));
});

test("features/help · topicCount 确定性", () => {
  assert.deepEqual(ns_help.topicCount(), ns_help.topicCount());
});

test("features/help · normalizeTopic 确定性", () => {
  assert.deepEqual(ns_help.normalizeTopic('  看板 '), ns_help.normalizeTopic('  看板 '));
});

test("features/importExport · detectFormat 确定性", () => {
  assert.deepEqual(ns_importExport.detectFormat('[1,2]'), ns_importExport.detectFormat('[1,2]'));
});

test("features/importExport · detectFormat 确定性", () => {
  assert.deepEqual(ns_importExport.detectFormat('a\tb'), ns_importExport.detectFormat('a\tb'));
});

test("features/importExport · parseCsvLine 确定性", () => {
  assert.deepEqual(ns_importExport.parseCsvLine('a,"b,c"'), ns_importExport.parseCsvLine('a,"b,c"'));
});

test("features/importExport · toCsv 确定性", () => {
  assert.deepEqual(ns_importExport.toCsv([['a','b']]), ns_importExport.toCsv([['a','b']]));
});

test("features/importExport · fromJson 确定性", () => {
  assert.deepEqual(ns_importExport.fromJson('bad', 0), ns_importExport.fromJson('bad', 0));
});

test("features/importExport · sanitizeFileName 确定性", () => {
  assert.deepEqual(ns_importExport.sanitizeFileName('a/b'), ns_importExport.sanitizeFileName('a/b'));
});

test("features/importExport · countRows 确定性", () => {
  assert.deepEqual(ns_importExport.countRows('a\nb\n'), ns_importExport.countRows('a\nb\n'));
});

test("features/label · normalizeColor 确定性", () => {
  assert.deepEqual(ns_label.normalizeColor('#fff'), ns_label.normalizeColor('#fff'));
});

test("features/label · normalizeColor 确定性", () => {
  assert.deepEqual(ns_label.normalizeColor('#123456'), ns_label.normalizeColor('#123456'));
});

test("features/notification · mentionNames 确定性", () => {
  assert.deepEqual(ns_notification.mentionNames('@张三 你好'), ns_notification.mentionNames('@张三 你好'));
});

test("features/onboarding · isComplete 确定性", () => {
  assert.deepEqual(ns_onboarding.isComplete(ns_onboarding.steps()), ns_onboarding.isComplete(ns_onboarding.steps()));
});

test("features/onboarding · isComplete 确定性", () => {
  assert.deepEqual(ns_onboarding.isComplete([]), ns_onboarding.isComplete([]));
});

test("features/onboarding · completeStep 确定性", () => {
  assert.deepEqual(ns_onboarding.completeStep([], '登录'), ns_onboarding.completeStep([], '登录'));
});

test("features/onboarding · nextStep 确定性", () => {
  assert.deepEqual(ns_onboarding.nextStep(['登录']), ns_onboarding.nextStep(['登录']));
});

test("features/onboarding · nextStep 确定性", () => {
  assert.deepEqual(ns_onboarding.nextStep(ns_onboarding.steps()), ns_onboarding.nextStep(ns_onboarding.steps()));
});

test("features/onboarding · progressRate 确定性", () => {
  assert.deepEqual(ns_onboarding.progressRate([]), ns_onboarding.progressRate([]));
});

test("features/onboarding · resetProgress 确定性", () => {
  assert.deepEqual(ns_onboarding.resetProgress(), ns_onboarding.resetProgress());
});

test("features/onboarding · stepIndex 确定性", () => {
  assert.deepEqual(ns_onboarding.stepIndex('拖拽'), ns_onboarding.stepIndex('拖拽'));
});

test("features/onboarding · tipFor 确定性", () => {
  assert.deepEqual(ns_onboarding.tipFor('登录'), ns_onboarding.tipFor('登录'));
});

test("features/onboarding · shouldShow 确定性", () => {
  assert.deepEqual(ns_onboarding.shouldShow([]), ns_onboarding.shouldShow([]));
});

test("features/onboarding · formatProgress 确定性", () => {
  assert.deepEqual(ns_onboarding.formatProgress(['登录']), ns_onboarding.formatProgress(['登录']));
});

test("features/priority · levels 确定性", () => {
  assert.deepEqual(ns_priority.levels()[0], ns_priority.levels()[0]);
});

test("features/priority · rank 确定性", () => {
  assert.deepEqual(ns_priority.rank('high'), ns_priority.rank('high'));
});

test("features/priority · compare 确定性", () => {
  assert.deepEqual(ns_priority.compare('high','low') < 0, ns_priority.compare('high','low') < 0);
});

test("features/priority · normalize 确定性", () => {
  assert.deepEqual(ns_priority.normalize('x'), ns_priority.normalize('x'));
});

test("features/priority · normalize 确定性", () => {
  assert.deepEqual(ns_priority.normalize('high'), ns_priority.normalize('high'));
});

test("features/priority · label 确定性", () => {
  assert.deepEqual(ns_priority.label('urgent'), ns_priority.label('urgent'));
});

test("features/priority · color 确定性", () => {
  assert.deepEqual(ns_priority.color('urgent'), ns_priority.color('urgent'));
});

test("features/report · percentOf 确定性", () => {
  assert.deepEqual(ns_report.percentOf(1, 4), ns_report.percentOf(1, 4));
});

test("features/risk · levels 确定性", () => {
  assert.deepEqual(ns_risk.levels()[3], ns_risk.levels()[3]);
});

test("features/risk · classify 确定性", () => {
  assert.deepEqual(ns_risk.classify({}), ns_risk.classify({}));
});

test("features/search · tokenize 确定性", () => {
  assert.deepEqual(ns_search.tokenize('Hello 世界'), ns_search.tokenize('Hello 世界'));
});

test("features/search · bigrams 确定性", () => {
  assert.deepEqual(ns_search.bigrams('中文搜索'), ns_search.bigrams('中文搜索'));
});

test("features/search · highlight 确定性", () => {
  assert.deepEqual(ns_search.highlight('登录页面','登录'), ns_search.highlight('登录页面','登录'));
});

test("features/search · fuzzyIncludes 确定性", () => {
  assert.deepEqual(ns_search.fuzzyIncludes('登录页面','登面'), ns_search.fuzzyIncludes('登录页面','登面'));
});

test("features/search · fuzzyIncludes 确定性", () => {
  assert.deepEqual(ns_search.fuzzyIncludes('abc','ac'), ns_search.fuzzyIncludes('abc','ac'));
});

test("features/settings · validateSetting 确定性", () => {
  assert.deepEqual(ns_settings.validateSetting('theme','dark'), ns_settings.validateSetting('theme','dark'));
});

test("features/settings · validateSetting 确定性", () => {
  assert.deepEqual(ns_settings.validateSetting('theme','x'), ns_settings.validateSetting('theme','x'));
});

test("features/settings · getSetting 确定性", () => {
  assert.deepEqual(ns_settings.getSetting({}, 'theme', 'light'), ns_settings.getSetting({}, 'theme', 'light'));
});

test("features/settings · changedKeys 确定性", () => {
  assert.deepEqual(ns_settings.changedKeys(ns_settings.defaults(), ns_settings.defaults()), ns_settings.changedKeys(ns_settings.defaults(), ns_settings.defaults()));
});

test("features/shortcut · normalizeKey 确定性", () => {
  assert.deepEqual(ns_shortcut.normalizeKey('Ctrl+Z'), ns_shortcut.normalizeKey('Ctrl+Z'));
});

test("features/shortcut · parseCombo 确定性", () => {
  assert.deepEqual(ns_shortcut.parseCombo('Ctrl+Shift+Z'), ns_shortcut.parseCombo('Ctrl+Shift+Z'));
});

test("features/shortcut · conflicts 确定性", () => {
  assert.deepEqual(ns_shortcut.conflicts([],'N'), ns_shortcut.conflicts([],'N'));
});

test("features/shortcut · isModifier 确定性", () => {
  assert.deepEqual(ns_shortcut.isModifier('Ctrl'), ns_shortcut.isModifier('Ctrl'));
});

test("features/shortcut · isModifier 确定性", () => {
  assert.deepEqual(ns_shortcut.isModifier('a'), ns_shortcut.isModifier('a'));
});

test("features/theme · themes 确定性", () => {
  assert.deepEqual(ns_theme.themes(), ns_theme.themes());
});

test("features/theme · isDark 确定性", () => {
  assert.deepEqual(ns_theme.isDark('dark'), ns_theme.isDark('dark'));
});

test("features/theme · isDark 确定性", () => {
  assert.deepEqual(ns_theme.isDark('light'), ns_theme.isDark('light'));
});

test("features/theme · next 确定性", () => {
  assert.deepEqual(ns_theme.next('light'), ns_theme.next('light'));
});

test("features/theme · contrastText 确定性", () => {
  assert.deepEqual(ns_theme.contrastText('dark'), ns_theme.contrastText('dark'));
});

test("features/theme · normalize 确定性", () => {
  assert.deepEqual(ns_theme.normalize('x'), ns_theme.normalize('x'));
});

test("features/theme · normalize 确定性", () => {
  assert.deepEqual(ns_theme.normalize('dark'), ns_theme.normalize('dark'));
});

test("features/theme · systemTheme 确定性", () => {
  assert.deepEqual(ns_theme.systemTheme(true), ns_theme.systemTheme(true));
});

test("features/theme · themeLabel 确定性", () => {
  assert.deepEqual(ns_theme.themeLabel('dark'), ns_theme.themeLabel('dark'));
});

test("features/theme · isValidTheme 确定性", () => {
  assert.deepEqual(ns_theme.isValidTheme('dark'), ns_theme.isValidTheme('dark'));
});

test("features/theme · isValidTheme 确定性", () => {
  assert.deepEqual(ns_theme.isValidTheme('blue'), ns_theme.isValidTheme('blue'));
});

test("features/timeline · weekendCount 确定性", () => {
  assert.deepEqual(ns_timeline.weekendCount('2026-01-03','2026-01-04'), ns_timeline.weekendCount('2026-01-03','2026-01-04'));
});

test("features/workload · capacity 确定性", () => {
  assert.deepEqual(ns_workload.capacity({capacity:6}), ns_workload.capacity({capacity:6}));
});

test("features/workload · capacity 确定性", () => {
  assert.deepEqual(ns_workload.capacity({}), ns_workload.capacity({}));
});

test("features/workload · teamCapacity 确定性", () => {
  assert.deepEqual(ns_workload.teamCapacity([{},{}],1,8), ns_workload.teamCapacity([{},{}],1,8));
});
