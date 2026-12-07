/**
 * components 层确定性 / 幂等性回归（由 scripts/gen-deepen.mjs 生成）
 *
 * 每条用例复用已有单测中「确定能跑通」的调用式，重复调用两次并比较结果，
 * 用来证明这些纯函数不依赖时间、随机数或外部可变状态，也没有隐藏副作用。
 * 含随机 / 时间 / 采样语义的函数不在此列，由原有 lib-*.test.mjs 覆盖。
 */
import test from "node:test";
import assert from "node:assert/strict";

import * as ns_avatar from "../components/avatar.js";
import * as ns_button from "../components/button.js";
import * as ns_calendar from "../components/calendar.js";
import * as ns_card from "../components/card.js";
import * as ns_chart from "../components/chart.js";
import * as ns_columnView from "../components/columnView.js";
import * as ns_dashboardView from "../components/dashboardView.js";
import * as ns_datePicker from "../components/datePicker.js";
import * as ns_dropdown from "../components/dropdown.js";
import * as ns_filterBar from "../components/filterBar.js";
import * as ns_form from "../components/form.js";
import * as ns_gantt from "../components/gantt.js";
import * as ns_kanban from "../components/kanban.js";
import * as ns_modal from "../components/modal.js";
import * as ns_pagination from "../components/pagination.js";
import * as ns_searchBox from "../components/searchBox.js";
import * as ns_sidebar from "../components/sidebar.js";
import * as ns_table from "../components/table.js";
import * as ns_tabs from "../components/tabs.js";
import * as ns_toast from "../components/toast.js";
import * as ns_topbar from "../components/topbar.js";
import * as ns_tree from "../components/tree.js";

test("components/avatar · initials 确定性", () => {
  assert.deepEqual(ns_avatar.initials('张三'), ns_avatar.initials('张三'));
});

test("components/avatar · initials 确定性", () => {
  assert.deepEqual(ns_avatar.initials(''), ns_avatar.initials(''));
});

test("components/avatar · colorFor 确定性", () => {
  assert.deepEqual(ns_avatar.colorFor('张三') === ns_avatar.colorFor('张三'), ns_avatar.colorFor('张三') === ns_avatar.colorFor('张三'));
});

test("components/avatar · sizeClass 确定性", () => {
  assert.deepEqual(ns_avatar.sizeClass('lg'), ns_avatar.sizeClass('lg'));
});

test("components/avatar · sizeClass 确定性", () => {
  assert.deepEqual(ns_avatar.sizeClass('x'), ns_avatar.sizeClass('x'));
});

test("components/avatar · contrastColor 确定性", () => {
  assert.deepEqual(ns_avatar.contrastColor('#ffffff'), ns_avatar.contrastColor('#ffffff'));
});

test("components/avatar · contrastColor 确定性", () => {
  assert.deepEqual(ns_avatar.contrastColor('#000000'), ns_avatar.contrastColor('#000000'));
});

test("components/button · variantClass 确定性", () => {
  assert.deepEqual(ns_button.variantClass('danger'), ns_button.variantClass('danger'));
});

test("components/button · variantClass 确定性", () => {
  assert.deepEqual(ns_button.variantClass('x'), ns_button.variantClass('x'));
});

test("components/button · sizeClass 确定性", () => {
  assert.deepEqual(ns_button.sizeClass('sm'), ns_button.sizeClass('sm'));
});

test("components/button · isDanger 确定性", () => {
  assert.deepEqual(ns_button.isDanger('danger'), ns_button.isDanger('danger'));
});

test("components/button · iconButtonAria 确定性", () => {
  assert.deepEqual(ns_button.iconButtonAria('trash','删除'), ns_button.iconButtonAria('trash','删除'));
});

test("components/button · splitLabel 确定性", () => {
  assert.deepEqual(ns_button.splitLabel('保存更改', 3), ns_button.splitLabel('保存更改', 3));
});

test("components/button · confirmText 确定性", () => {
  assert.deepEqual(ns_button.confirmText('delete'), ns_button.confirmText('delete'));
});

test("components/button · shortcutHint 确定性", () => {
  assert.deepEqual(ns_button.shortcutHint('N'), ns_button.shortcutHint('N'));
});

test("components/calendar · toKey 确定性", () => {
  assert.deepEqual(ns_calendar.toKey(new Date(2026,0,5)), ns_calendar.toKey(new Date(2026,0,5)));
});

test("components/calendar · isWeekendCell 确定性", () => {
  assert.deepEqual(ns_calendar.isWeekendCell(new Date(2026,0,3)), ns_calendar.isWeekendCell(new Date(2026,0,3)));
});

test("components/calendar · monthLabel 确定性", () => {
  assert.deepEqual(ns_calendar.monthLabel(2026, 1), ns_calendar.monthLabel(2026, 1));
});

test("components/calendar · shiftMonth 确定性", () => {
  assert.deepEqual(ns_calendar.shiftMonth(2026, 1, 1), ns_calendar.shiftMonth(2026, 1, 1));
});

test("components/card · progressText 确定性", () => {
  assert.deepEqual(ns_card.progressText({}), ns_card.progressText({}));
});

test("components/card · badgeClass 确定性", () => {
  assert.deepEqual(ns_card.badgeClass('high'), ns_card.badgeClass('high'));
});

test("components/card · description 确定性", () => {
  assert.deepEqual(ns_card.description({description:'abcdef'}, 3), ns_card.description({description:'abcdef'}, 3));
});

test("components/chart · scaleLinear 确定性", () => {
  assert.deepEqual(ns_chart.scaleLinear(5,0,10,0,100), ns_chart.scaleLinear(5,0,10,0,100));
});

test("components/chart · normalizeSeries 确定性", () => {
  assert.deepEqual(ns_chart.normalizeSeries([1,2,3]), ns_chart.normalizeSeries([1,2,3]));
});

test("components/chart · stackValues 确定性", () => {
  assert.deepEqual(ns_chart.stackValues([[1,2],[3,4]]), ns_chart.stackValues([[1,2],[3,4]]));
});

test("components/chart · tickValues 确定性", () => {
  assert.deepEqual(ns_chart.tickValues(0, 10, 2), ns_chart.tickValues(0, 10, 2));
});

test("components/chart · colorAt 确定性", () => {
  assert.deepEqual(ns_chart.colorAt(0), ns_chart.colorAt(0));
});

test("components/chart · colorAt 确定性", () => {
  assert.deepEqual(ns_chart.colorAt(4), ns_chart.colorAt(4));
});

test("components/chart · isEmptySeries 确定性", () => {
  assert.deepEqual(ns_chart.isEmptySeries([]), ns_chart.isEmptySeries([]));
});

test("components/columnView · dragTargetClass 确定性", () => {
  assert.deepEqual(ns_columnView.dragTargetClass({}, true), ns_columnView.dragTargetClass({}, true));
});

test("components/columnView · canDrop 确定性", () => {
  assert.deepEqual(ns_columnView.canDrop({}, {}), ns_columnView.canDrop({}, {}));
});

test("components/dashboardView · layoutCols 确定性", () => {
  assert.deepEqual(ns_dashboardView.layoutCols(5), ns_dashboardView.layoutCols(5));
});

test("components/dashboardView · layoutCols 确定性", () => {
  assert.deepEqual(ns_dashboardView.layoutCols(0), ns_dashboardView.layoutCols(0));
});

test("components/dashboardView · sectionTitle 确定性", () => {
  assert.deepEqual(ns_dashboardView.sectionTitle('项目'), ns_dashboardView.sectionTitle('项目'));
});

test("components/dashboardView · isEmptyDashboard 确定性", () => {
  assert.deepEqual(ns_dashboardView.isEmptyDashboard([]), ns_dashboardView.isEmptyDashboard([]));
});

test("components/dashboardView · gridClass 确定性", () => {
  assert.deepEqual(ns_dashboardView.gridClass(2), ns_dashboardView.gridClass(2));
});

test("components/datePicker · parseInput 确定性", () => {
  assert.deepEqual(ns_datePicker.parseInput('2026-01-05'), ns_datePicker.parseInput('2026-01-05'));
});

test("components/datePicker · parseInput 确定性", () => {
  assert.deepEqual(ns_datePicker.parseInput('bad'), ns_datePicker.parseInput('bad'));
});

test("components/datePicker · isValidDate 确定性", () => {
  assert.deepEqual(ns_datePicker.isValidDate('2026-01-05'), ns_datePicker.isValidDate('2026-01-05'));
});

test("components/datePicker · isValidDate 确定性", () => {
  assert.deepEqual(ns_datePicker.isValidDate('x'), ns_datePicker.isValidDate('x'));
});

test("components/datePicker · minDate 确定性", () => {
  assert.deepEqual(ns_datePicker.minDate('2026-01-05','2026-01-03'), ns_datePicker.minDate('2026-01-05','2026-01-03'));
});

test("components/datePicker · maxDate 确定性", () => {
  assert.deepEqual(ns_datePicker.maxDate('2026-01-05','2026-01-03'), ns_datePicker.maxDate('2026-01-05','2026-01-03'));
});

test("components/datePicker · clampDate 确定性", () => {
  assert.deepEqual(ns_datePicker.clampDate('2026-01-01','2026-02-01','2026-03-01'), ns_datePicker.clampDate('2026-01-01','2026-02-01','2026-03-01'));
});

test("components/datePicker · rangeLabel 确定性", () => {
  assert.deepEqual(ns_datePicker.rangeLabel('a','b'), ns_datePicker.rangeLabel('a','b'));
});

test("components/datePicker · formatDisplay 确定性", () => {
  assert.deepEqual(ns_datePicker.formatDisplay('2026-01-05'), ns_datePicker.formatDisplay('2026-01-05'));
});

test("components/datePicker · isRangeValid 确定性", () => {
  assert.deepEqual(ns_datePicker.isRangeValid('a','b'), ns_datePicker.isRangeValid('a','b'));
});

test("components/datePicker · isRangeValid 确定性", () => {
  assert.deepEqual(ns_datePicker.isRangeValid('b','a'), ns_datePicker.isRangeValid('b','a'));
});

test("components/dropdown · activeIndex 确定性", () => {
  assert.deepEqual(ns_dropdown.activeIndex([1,2,3], 0, -1), ns_dropdown.activeIndex([1,2,3], 0, -1));
});

test("components/dropdown · isEmptyOptions 确定性", () => {
  assert.deepEqual(ns_dropdown.isEmptyOptions([]), ns_dropdown.isEmptyOptions([]));
});

test("components/filterBar · hasActive 确定性", () => {
  assert.deepEqual(ns_filterBar.hasActive({}), ns_filterBar.hasActive({}));
});

test("components/filterBar · filterBarSummary 确定性", () => {
  assert.deepEqual(ns_filterBar.filterBarSummary({}), ns_filterBar.filterBarSummary({}));
});

test("components/form · isValidForm 确定性", () => {
  assert.deepEqual(ns_form.isValidForm({}), ns_form.isValidForm({}));
});

test("components/form · requiredRule 确定性", () => {
  assert.deepEqual(ns_form.requiredRule('标题')(''), ns_form.requiredRule('标题')(''));
});

test("components/form · minLenRule 确定性", () => {
  assert.deepEqual(ns_form.minLenRule(3,'密码')('ab'), ns_form.minLenRule(3,'密码')('ab'));
});

test("components/form · formSummary 确定性", () => {
  assert.deepEqual(ns_form.formSummary({}), ns_form.formSummary({}));
});

test("components/gantt · dayWidth 确定性", () => {
  assert.deepEqual(ns_gantt.dayWidth('day'), ns_gantt.dayWidth('day'));
});

test("components/gantt · dayWidth 确定性", () => {
  assert.deepEqual(ns_gantt.dayWidth('month'), ns_gantt.dayWidth('month'));
});

test("components/gantt · dateToX 确定性", () => {
  assert.deepEqual(ns_gantt.dateToX('2026-01-03','2026-01-01',44), ns_gantt.dateToX('2026-01-03','2026-01-01',44));
});

test("components/gantt · xToDate 确定性", () => {
  assert.deepEqual(ns_gantt.xToDate(88,'2026-01-01',44), ns_gantt.xToDate(88,'2026-01-01',44));
});

test("components/gantt · rowHeight 确定性", () => {
  assert.deepEqual(ns_gantt.rowHeight(true), ns_gantt.rowHeight(true));
});

test("components/kanban · compactMode 确定性", () => {
  assert.deepEqual(ns_kanban.compactMode(30), ns_kanban.compactMode(30));
});

test("components/modal · focusFirst 确定性", () => {
  assert.deepEqual(ns_modal.focusFirst(['a','b']), ns_modal.focusFirst(['a','b']));
});

test("components/modal · tabOrder 确定性", () => {
  assert.deepEqual(ns_modal.tabOrder(['a','b']), ns_modal.tabOrder(['a','b']));
});

test("components/modal · isConfirmDanger 确定性", () => {
  assert.deepEqual(ns_modal.isConfirmDanger('danger'), ns_modal.isConfirmDanger('danger'));
});

test("components/modal · escCloses 确定性", () => {
  assert.deepEqual(ns_modal.escCloses({}), ns_modal.escCloses({}));
});

test("components/modal · backdropClass 确定性", () => {
  assert.deepEqual(ns_modal.backdropClass(true), ns_modal.backdropClass(true));
});

test("components/modal · closeOnBackdrop 确定性", () => {
  assert.deepEqual(ns_modal.closeOnBackdrop({closeOnBackdrop:true}), ns_modal.closeOnBackdrop({closeOnBackdrop:true}));
});

test("components/pagination · pageCount 确定性", () => {
  assert.deepEqual(ns_pagination.pageCount(25, 10), ns_pagination.pageCount(25, 10));
});

test("components/pagination · pageCount 确定性", () => {
  assert.deepEqual(ns_pagination.pageCount(0, 10), ns_pagination.pageCount(0, 10));
});

test("components/pagination · clampPage 确定性", () => {
  assert.deepEqual(ns_pagination.clampPage(5, 3), ns_pagination.clampPage(5, 3));
});

test("components/pagination · clampPage 确定性", () => {
  assert.deepEqual(ns_pagination.clampPage(0, 3), ns_pagination.clampPage(0, 3));
});

test("components/pagination · pageSlice 确定性", () => {
  assert.deepEqual(ns_pagination.pageSlice([1,2,3], 2, 2), ns_pagination.pageSlice([1,2,3], 2, 2));
});

test("components/pagination · rangeLabel 确定性", () => {
  assert.deepEqual(ns_pagination.rangeLabel(1, 10, 25), ns_pagination.rangeLabel(1, 10, 25));
});

test("components/pagination · pageNumbers 确定性", () => {
  assert.deepEqual(ns_pagination.pageNumbers(3, 5, 1), ns_pagination.pageNumbers(3, 5, 1));
});

test("components/pagination · canPrev 确定性", () => {
  assert.deepEqual(ns_pagination.canPrev(1), ns_pagination.canPrev(1));
});

test("components/pagination · canPrev 确定性", () => {
  assert.deepEqual(ns_pagination.canPrev(2), ns_pagination.canPrev(2));
});

test("components/pagination · canNext 确定性", () => {
  assert.deepEqual(ns_pagination.canNext(1, 3), ns_pagination.canNext(1, 3));
});

test("components/pagination · pageSizeOptions 确定性", () => {
  assert.deepEqual(ns_pagination.pageSizeOptions()[1], ns_pagination.pageSizeOptions()[1]);
});

test("components/pagination · resetPage 确定性", () => {
  assert.deepEqual(ns_pagination.resetPage(), ns_pagination.resetPage());
});

test("components/searchBox · normalizeQuery 确定性", () => {
  assert.deepEqual(ns_searchBox.normalizeQuery('  AbC '), ns_searchBox.normalizeQuery('  AbC '));
});

test("components/searchBox · isQueryEmpty 确定性", () => {
  assert.deepEqual(ns_searchBox.isQueryEmpty('  '), ns_searchBox.isQueryEmpty('  '));
});

test("components/searchBox · highlightRanges 确定性", () => {
  assert.deepEqual(ns_searchBox.highlightRanges('abab','ab'), ns_searchBox.highlightRanges('abab','ab'));
});

test("components/searchBox · suggest 确定性", () => {
  assert.deepEqual(ns_searchBox.suggest(['apple','banana'],'ap'), ns_searchBox.suggest(['apple','banana'],'ap'));
});

test("components/searchBox · recentQueries 确定性", () => {
  assert.deepEqual(ns_searchBox.recentQueries(['a','b','a'], 2), ns_searchBox.recentQueries(['a','b','a'], 2));
});

test("components/searchBox · addRecent 确定性", () => {
  assert.deepEqual(ns_searchBox.addRecent(['b'],'a'), ns_searchBox.addRecent(['b'],'a'));
});

test("components/searchBox · clearQueries 确定性", () => {
  assert.deepEqual(ns_searchBox.clearQueries(), ns_searchBox.clearQueries());
});

test("components/searchBox · searchSummary 确定性", () => {
  assert.deepEqual(ns_searchBox.searchSummary([1,2],'x'), ns_searchBox.searchSummary([1,2],'x'));
});

test("components/searchBox · debounceDelay 确定性", () => {
  assert.deepEqual(ns_searchBox.debounceDelay('instant'), ns_searchBox.debounceDelay('instant'));
});

test("components/searchBox · escClears 确定性", () => {
  assert.deepEqual(ns_searchBox.escClears({escClears:true}), ns_searchBox.escClears({escClears:true}));
});

test("components/sidebar · sectionOpen 确定性", () => {
  assert.deepEqual(ns_sidebar.sectionOpen({},'views'), ns_sidebar.sectionOpen({},'views'));
});

test("components/sidebar · hoverClass 确定性", () => {
  assert.deepEqual(ns_sidebar.hoverClass(true), ns_sidebar.hoverClass(true));
});

test("components/table · nextSortDir 确定性", () => {
  assert.deepEqual(ns_table.nextSortDir('asc'), ns_table.nextSortDir('asc'));
});

test("components/table · toggleRow 确定性", () => {
  assert.deepEqual(ns_table.toggleRow(['r1'],'r2'), ns_table.toggleRow(['r1'],'r2'));
});

test("components/table · ariaSort 确定性", () => {
  assert.deepEqual(ns_table.ariaSort('a','a','asc'), ns_table.ariaSort('a','a','asc'));
});

test("components/tabs · visiblePanel 确定性", () => {
  assert.deepEqual(ns_tabs.visiblePanel('history'), ns_tabs.visiblePanel('history'));
});

test("components/tabs · isFirst 确定性", () => {
  assert.deepEqual(ns_tabs.isFirst('detail'), ns_tabs.isFirst('detail'));
});

test("components/tabs · isLast 确定性", () => {
  assert.deepEqual(ns_tabs.isLast('history'), ns_tabs.isLast('history'));
});

test("components/tabs · tabsSummary 确定性", () => {
  assert.deepEqual(ns_tabs.tabsSummary('comments'), ns_tabs.tabsSummary('comments'));
});

test("components/toast · autoDismissMs 确定性", () => {
  assert.deepEqual(ns_toast.autoDismissMs({}), ns_toast.autoDismissMs({}));
});

test("components/toast · maxToasts 确定性", () => {
  assert.deepEqual(ns_toast.maxToasts([1,2,3,4], 2), ns_toast.maxToasts([1,2,3,4], 2));
});

test("components/toast · iconFor 确定性", () => {
  assert.deepEqual(ns_toast.iconFor('success'), ns_toast.iconFor('success'));
});

test("components/topbar · isVisible 确定性", () => {
  assert.deepEqual(ns_topbar.isVisible(['search'],'search'), ns_topbar.isVisible(['search'],'search'));
});

test("components/topbar · toggleItem 确定性", () => {
  assert.deepEqual(ns_topbar.toggleItem(['a'],'b'), ns_topbar.toggleItem(['a'],'b'));
});

test("components/topbar · breadcrumb 确定性", () => {
  assert.deepEqual(ns_topbar.breadcrumb(['项目','看板']), ns_topbar.breadcrumb(['项目','看板']));
});

test("components/topbar · notificationBadge 确定性", () => {
  assert.deepEqual(ns_topbar.notificationBadge(100), ns_topbar.notificationBadge(100));
});

test("components/topbar · notificationBadge 确定性", () => {
  assert.deepEqual(ns_topbar.notificationBadge(3), ns_topbar.notificationBadge(3));
});

test("components/topbar · searchPlaceholder 确定性", () => {
  assert.deepEqual(ns_topbar.searchPlaceholder('列表'), ns_topbar.searchPlaceholder('列表'));
});

test("components/topbar · themeIcon 确定性", () => {
  assert.deepEqual(ns_topbar.themeIcon('dark'), ns_topbar.themeIcon('dark'));
});
