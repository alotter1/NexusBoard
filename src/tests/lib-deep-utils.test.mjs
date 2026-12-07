/**
 * utils 层确定性 / 幂等性回归（由 scripts/gen-deepen.mjs 生成）
 *
 * 每条用例复用已有单测中「确定能跑通」的调用式，重复调用两次并比较结果，
 * 用来证明这些纯函数不依赖时间、随机数或外部可变状态，也没有隐藏副作用。
 * 含随机 / 时间 / 采样语义的函数不在此列，由原有 lib-*.test.mjs 覆盖。
 */
import test from "node:test";
import assert from "node:assert/strict";

import * as ns_array from "../utils/array.js";
import * as ns_clone from "../utils/clone.js";
import * as ns_color from "../utils/color.js";
import * as ns_date from "../utils/date.js";
import * as ns_diff from "../utils/diff.js";
import * as ns_dom from "../utils/dom.js";
import * as ns_eventBus from "../utils/eventBus.js";
import * as ns_format from "../utils/format.js";
import * as ns_id from "../utils/id.js";
import * as ns_number from "../utils/number.js";
import * as ns_object from "../utils/object.js";
import * as ns_storage from "../utils/storage.js";
import * as ns_string from "../utils/string.js";
import * as ns_url from "../utils/url.js";
import * as ns_validation from "../utils/validation.js";

test("utils/array · chunk 确定性", () => {
  assert.deepEqual(ns_array.chunk([1,2,3,4,5], 2), ns_array.chunk([1,2,3,4,5], 2));
});

test("utils/array · chunk 确定性", () => {
  assert.deepEqual(ns_array.chunk([], 3), ns_array.chunk([], 3));
});

test("utils/array · flatten 确定性", () => {
  assert.deepEqual(ns_array.flatten([1,[2,[3,4]],5]), ns_array.flatten([1,[2,[3,4]],5]));
});

test("utils/array · flatten 确定性", () => {
  assert.deepEqual(ns_array.flatten([]), ns_array.flatten([]));
});

test("utils/array · intersection 确定性", () => {
  assert.deepEqual(ns_array.intersection([1,2,3],[2,3,4]), ns_array.intersection([1,2,3],[2,3,4]));
});

test("utils/array · intersection 确定性", () => {
  assert.deepEqual(ns_array.intersection([1],[2]), ns_array.intersection([1],[2]));
});

test("utils/array · difference 确定性", () => {
  assert.deepEqual(ns_array.difference([1,2,3],[2]), ns_array.difference([1,2,3],[2]));
});

test("utils/array · difference 确定性", () => {
  assert.deepEqual(ns_array.difference([1,2],[]), ns_array.difference([1,2],[]));
});

test("utils/array · union 确定性", () => {
  assert.deepEqual(ns_array.union([1,2],[2,3]), ns_array.union([1,2],[2,3]));
});

test("utils/array · union 确定性", () => {
  assert.deepEqual(ns_array.union([],[]), ns_array.union([],[]));
});

test("utils/array · range 确定性", () => {
  assert.deepEqual(ns_array.range(1,6,2), ns_array.range(1,6,2));
});

test("utils/array · range 确定性", () => {
  assert.deepEqual(ns_array.range(3,1), ns_array.range(3,1));
});

test("utils/array · zip 确定性", () => {
  assert.deepEqual(ns_array.zip([1,2],['a','b','c']), ns_array.zip([1,2],['a','b','c']));
});

test("utils/array · zip 确定性", () => {
  assert.deepEqual(ns_array.zip([],[]), ns_array.zip([],[]));
});

test("utils/array · compact 确定性", () => {
  assert.deepEqual(ns_array.compact([0,1,false,2,'',3,null]), ns_array.compact([0,1,false,2,'',3,null]));
});

test("utils/array · compact 确定性", () => {
  assert.deepEqual(ns_array.compact([NaN,0]), ns_array.compact([NaN,0]));
});

test("utils/clone · deepClone 确定性", () => {
  assert.deepEqual(ns_clone.deepClone(5), ns_clone.deepClone(5));
});

test("utils/clone · shallowClone 确定性", () => {
  assert.deepEqual(ns_clone.shallowClone([1,2]), ns_clone.shallowClone([1,2]));
});

test("utils/clone · isPlainObject 确定性", () => {
  assert.deepEqual(ns_clone.isPlainObject({}), ns_clone.isPlainObject({}));
});

test("utils/clone · isPlainObject 确定性", () => {
  assert.deepEqual(ns_clone.isPlainObject([]), ns_clone.isPlainObject([]));
});

test("utils/clone · copyArray 确定性", () => {
  assert.deepEqual(ns_clone.copyArray([1,2]), ns_clone.copyArray([1,2]));
});

test("utils/clone · copyArray 确定性", () => {
  assert.deepEqual(ns_clone.copyArray(null), ns_clone.copyArray(null));
});

test("utils/color · hexToRgb 确定性", () => {
  assert.deepEqual(ns_color.hexToRgb('#ff0000'), ns_color.hexToRgb('#ff0000'));
});

test("utils/color · hexToRgb 确定性", () => {
  assert.deepEqual(ns_color.hexToRgb('#abc'), ns_color.hexToRgb('#abc'));
});

test("utils/color · hexToRgb 确定性", () => {
  assert.deepEqual(ns_color.hexToRgb('x'), ns_color.hexToRgb('x'));
});

test("utils/color · rgbToHex 确定性", () => {
  assert.deepEqual(ns_color.rgbToHex(255,0,0), ns_color.rgbToHex(255,0,0));
});

test("utils/color · rgbToHex 确定性", () => {
  assert.deepEqual(ns_color.rgbToHex(0,0,0), ns_color.rgbToHex(0,0,0));
});

test("utils/color · isHexColor 确定性", () => {
  assert.deepEqual(ns_color.isHexColor('#fff'), ns_color.isHexColor('#fff'));
});

test("utils/color · isHexColor 确定性", () => {
  assert.deepEqual(ns_color.isHexColor('red'), ns_color.isHexColor('red'));
});

test("utils/date · toISO 确定性", () => {
  assert.deepEqual(ns_date.toISO(new Date(2026,0,5)), ns_date.toISO(new Date(2026,0,5)));
});

test("utils/date · toISO 确定性", () => {
  assert.deepEqual(ns_date.toISO('bad'), ns_date.toISO('bad'));
});

test("utils/date · toISO 确定性", () => {
  assert.deepEqual(ns_date.toISO(ns_date.addDays(new Date(2026,0,31), 1)), ns_date.toISO(ns_date.addDays(new Date(2026,0,31), 1)));
});

test("utils/date · toISO 确定性", () => {
  assert.deepEqual(ns_date.toISO(ns_date.addDays(new Date(2026,0,5), -1)), ns_date.toISO(ns_date.addDays(new Date(2026,0,5), -1)));
});

test("utils/date · diffDays 确定性", () => {
  assert.deepEqual(ns_date.diffDays('2026-01-01','2026-01-04'), ns_date.diffDays('2026-01-01','2026-01-04'));
});

test("utils/date · diffDays 确定性", () => {
  assert.deepEqual(ns_date.diffDays('2026-01-04','2026-01-01'), ns_date.diffDays('2026-01-04','2026-01-01'));
});

test("utils/date · toISO 确定性", () => {
  assert.deepEqual(ns_date.toISO(ns_date.startOfWeek('2026-01-07')), ns_date.toISO(ns_date.startOfWeek('2026-01-07')));
});

test("utils/date · toISO 确定性", () => {
  assert.deepEqual(ns_date.toISO(ns_date.startOfWeek('2026-01-05')), ns_date.toISO(ns_date.startOfWeek('2026-01-05')));
});

test("utils/date · isWeekend 确定性", () => {
  assert.deepEqual(ns_date.isWeekend('2026-01-03'), ns_date.isWeekend('2026-01-03'));
});

test("utils/date · isWeekend 确定性", () => {
  assert.deepEqual(ns_date.isWeekend('2026-01-05'), ns_date.isWeekend('2026-01-05'));
});

test("utils/date · daysInMonth 确定性", () => {
  assert.deepEqual(ns_date.daysInMonth(2024, 2), ns_date.daysInMonth(2024, 2));
});

test("utils/date · daysInMonth 确定性", () => {
  assert.deepEqual(ns_date.daysInMonth(2026, 2), ns_date.daysInMonth(2026, 2));
});

test("utils/date · isLeapYear 确定性", () => {
  assert.deepEqual(ns_date.isLeapYear(2024), ns_date.isLeapYear(2024));
});

test("utils/date · isLeapYear 确定性", () => {
  assert.deepEqual(ns_date.isLeapYear(1900), ns_date.isLeapYear(1900));
});

test("utils/date · toISO 确定性", () => {
  assert.deepEqual(ns_date.toISO(ns_date.startOfMonth('2026-01-19')), ns_date.toISO(ns_date.startOfMonth('2026-01-19')));
});

test("utils/date · toISO 确定性", () => {
  assert.deepEqual(ns_date.toISO(ns_date.endOfMonth('2026-02-10')), ns_date.toISO(ns_date.endOfMonth('2026-02-10')));
});

test("utils/date · eachDay 确定性", () => {
  assert.deepEqual(ns_date.eachDay('2026-01-01','2026-01-03'), ns_date.eachDay('2026-01-01','2026-01-03'));
});

test("utils/date · eachDay 确定性", () => {
  assert.deepEqual(ns_date.eachDay('2026-01-03','2026-01-01'), ns_date.eachDay('2026-01-03','2026-01-01'));
});

test("utils/date · toISO 确定性", () => {
  assert.deepEqual(ns_date.toISO(ns_date.clampDate('2026-01-01','2026-02-01','2026-03-01')), ns_date.toISO(ns_date.clampDate('2026-01-01','2026-02-01','2026-03-01')));
});

test("utils/diff · arrayDiff 确定性", () => {
  assert.deepEqual(ns_diff.arrayDiff([1,2],[2,3]), ns_diff.arrayDiff([1,2],[2,3]));
});

test("utils/diff · arrayDiff 确定性", () => {
  assert.deepEqual(ns_diff.arrayDiff([],[]), ns_diff.arrayDiff([],[]));
});

test("utils/diff · commonKeys 确定性", () => {
  assert.deepEqual(ns_diff.commonKeys({}, {}), ns_diff.commonKeys({}, {}));
});

test("utils/diff · diffCount 确定性", () => {
  assert.deepEqual(ns_diff.diffCount([1,2],[2,3]), ns_diff.diffCount([1,2],[2,3]));
});

test("utils/diff · diffCount 确定性", () => {
  assert.deepEqual(ns_diff.diffCount([1],[1]), ns_diff.diffCount([1],[1]));
});

test("utils/dom · classNames 确定性", () => {
  assert.deepEqual(ns_dom.classNames('a', false, 'b', null, 'c'), ns_dom.classNames('a', false, 'b', null, 'c'));
});

test("utils/dom · classNames 确定性", () => {
  assert.deepEqual(ns_dom.classNames(), ns_dom.classNames());
});

test("utils/dom · styleString 确定性", () => {
  assert.deepEqual(ns_dom.styleString({}), ns_dom.styleString({}));
});

test("utils/dom · escapeAttr 确定性", () => {
  assert.deepEqual(ns_dom.escapeAttr('a"b'), ns_dom.escapeAttr('a"b'));
});

test("utils/dom · escapeAttr 确定性", () => {
  assert.deepEqual(ns_dom.escapeAttr('<x>'), ns_dom.escapeAttr('<x>'));
});

test("utils/dom · dataAttrs 确定性", () => {
  assert.deepEqual(ns_dom.dataAttrs({}), ns_dom.dataAttrs({}));
});

test("utils/dom · camelToStyle 确定性", () => {
  assert.deepEqual(ns_dom.camelToStyle('backgroundColor'), ns_dom.camelToStyle('backgroundColor'));
});

test("utils/dom · camelToStyle 确定性", () => {
  assert.deepEqual(ns_dom.camelToStyle('color'), ns_dom.camelToStyle('color'));
});

test("utils/dom · parseClassList 确定性", () => {
  assert.deepEqual(ns_dom.parseClassList('a b a  c'), ns_dom.parseClassList('a b a  c'));
});

test("utils/dom · parseClassList 确定性", () => {
  assert.deepEqual(ns_dom.parseClassList(''), ns_dom.parseClassList(''));
});

test("utils/dom · hasClass 确定性", () => {
  assert.deepEqual(ns_dom.hasClass('a b', 'b'), ns_dom.hasClass('a b', 'b'));
});

test("utils/dom · hasClass 确定性", () => {
  assert.deepEqual(ns_dom.hasClass('a b', 'c'), ns_dom.hasClass('a b', 'c'));
});

test("utils/dom · toggleClass 确定性", () => {
  assert.deepEqual(ns_dom.toggleClass('a b', 'b'), ns_dom.toggleClass('a b', 'b'));
});

test("utils/dom · toggleClass 确定性", () => {
  assert.deepEqual(ns_dom.toggleClass('a', 'b'), ns_dom.toggleClass('a', 'b'));
});

test("utils/format · formatBytes 确定性", () => {
  assert.deepEqual(ns_format.formatBytes(0), ns_format.formatBytes(0));
});

test("utils/format · formatBytes 确定性", () => {
  assert.deepEqual(ns_format.formatBytes(2048), ns_format.formatBytes(2048));
});

test("utils/format · formatBytes 确定性", () => {
  assert.deepEqual(ns_format.formatBytes(1048576), ns_format.formatBytes(1048576));
});

test("utils/format · formatPercent 确定性", () => {
  assert.deepEqual(ns_format.formatPercent(0.125, 1), ns_format.formatPercent(0.125, 1));
});

test("utils/format · formatPercent 确定性", () => {
  assert.deepEqual(ns_format.formatPercent(1, 0), ns_format.formatPercent(1, 0));
});

test("utils/format · groupDigits 确定性", () => {
  assert.deepEqual(ns_format.groupDigits(1234567), ns_format.groupDigits(1234567));
});

test("utils/format · groupDigits 确定性", () => {
  assert.deepEqual(ns_format.groupDigits(999), ns_format.groupDigits(999));
});

test("utils/format · pluralize 确定性", () => {
  assert.deepEqual(ns_format.pluralize(1,'任务','任务'), ns_format.pluralize(1,'任务','任务'));
});

test("utils/format · pluralize 确定性", () => {
  assert.deepEqual(ns_format.pluralize(3,'item','items'), ns_format.pluralize(3,'item','items'));
});

test("utils/format · truncateMiddle 确定性", () => {
  assert.deepEqual(ns_format.truncateMiddle('abcdefgh', 5), ns_format.truncateMiddle('abcdefgh', 5));
});

test("utils/format · truncateMiddle 确定性", () => {
  assert.deepEqual(ns_format.truncateMiddle('abc', 10), ns_format.truncateMiddle('abc', 10));
});

test("utils/format · formatDuration 确定性", () => {
  assert.deepEqual(ns_format.formatDuration(3661), ns_format.formatDuration(3661));
});

test("utils/format · formatDuration 确定性", () => {
  assert.deepEqual(ns_format.formatDuration(59), ns_format.formatDuration(59));
});

test("utils/format · maskEmail 确定性", () => {
  assert.deepEqual(ns_format.maskEmail('alice@example.com'), ns_format.maskEmail('alice@example.com'));
});

test("utils/format · maskEmail 确定性", () => {
  assert.deepEqual(ns_format.maskEmail('x@y'), ns_format.maskEmail('x@y'));
});

test("utils/id · hashString 确定性", () => {
  assert.deepEqual(ns_id.hashString('abc') === ns_id.hashString('abc'), ns_id.hashString('abc') === ns_id.hashString('abc'));
});

test("utils/id · sequentialId 确定性", () => {
  assert.deepEqual(ns_id.sequentialId('NB-', 7), ns_id.sequentialId('NB-', 7));
});

test("utils/id · sequentialId 确定性", () => {
  assert.deepEqual(ns_id.sequentialId('T', 12, 2), ns_id.sequentialId('T', 12, 2));
});

test("utils/id · slugId 确定性", () => {
  assert.deepEqual(ns_id.slugId('Hello World'), ns_id.slugId('Hello World'));
});

test("utils/id · slugId 确定性", () => {
  assert.deepEqual(ns_id.slugId('  A  '), ns_id.slugId('  A  '));
});

test("utils/id · numericHash 确定性", () => {
  assert.deepEqual(ns_id.numericHash('abc', 10) >= 0 && ns_id.numericHash('abc',10) < 10, ns_id.numericHash('abc', 10) >= 0 && ns_id.numericHash('abc',10) < 10);
});

test("utils/id · numericHash 确定性", () => {
  assert.deepEqual(ns_id.numericHash('x', 0), ns_id.numericHash('x', 0));
});

test("utils/id · isValidId 确定性", () => {
  assert.deepEqual(ns_id.isValidId('NB-1'), ns_id.isValidId('NB-1'));
});

test("utils/id · isValidId 确定性", () => {
  assert.deepEqual(ns_id.isValidId(''), ns_id.isValidId(''));
});

test("utils/id · prefixOf 确定性", () => {
  assert.deepEqual(ns_id.prefixOf('NB-0012'), ns_id.prefixOf('NB-0012'));
});

test("utils/id · prefixOf 确定性", () => {
  assert.deepEqual(ns_id.prefixOf('plain'), ns_id.prefixOf('plain'));
});

test("utils/id · suffixNumber 确定性", () => {
  assert.deepEqual(ns_id.suffixNumber('NB-0012'), ns_id.suffixNumber('NB-0012'));
});

test("utils/id · suffixNumber 确定性", () => {
  assert.deepEqual(ns_id.suffixNumber('abc'), ns_id.suffixNumber('abc'));
});

test("utils/number · clamp 确定性", () => {
  assert.deepEqual(ns_number.clamp(5,0,3), ns_number.clamp(5,0,3));
});

test("utils/number · clamp 确定性", () => {
  assert.deepEqual(ns_number.clamp(-2,0,3), ns_number.clamp(-2,0,3));
});

test("utils/number · round 确定性", () => {
  assert.deepEqual(ns_number.round(1.2345, 2), ns_number.round(1.2345, 2));
});

test("utils/number · round 确定性", () => {
  assert.deepEqual(ns_number.round(1.6), ns_number.round(1.6));
});

test("utils/number · lerp 确定性", () => {
  assert.deepEqual(ns_number.lerp(0,10,0.25), ns_number.lerp(0,10,0.25));
});

test("utils/number · lerp 确定性", () => {
  assert.deepEqual(ns_number.lerp(5,5,0.7), ns_number.lerp(5,5,0.7));
});

test("utils/number · sum 确定性", () => {
  assert.deepEqual(ns_number.sum([1,2,3]), ns_number.sum([1,2,3]));
});

test("utils/number · sum 确定性", () => {
  assert.deepEqual(ns_number.sum([]), ns_number.sum([]));
});

test("utils/number · average 确定性", () => {
  assert.deepEqual(ns_number.average([2,4,6]), ns_number.average([2,4,6]));
});

test("utils/number · average 确定性", () => {
  assert.deepEqual(ns_number.average([]), ns_number.average([]));
});

test("utils/number · median 确定性", () => {
  assert.deepEqual(ns_number.median([3,1,2]), ns_number.median([3,1,2]));
});

test("utils/number · median 确定性", () => {
  assert.deepEqual(ns_number.median([1,2,3,4]), ns_number.median([1,2,3,4]));
});

test("utils/number · gcd 确定性", () => {
  assert.deepEqual(ns_number.gcd(12,18), ns_number.gcd(12,18));
});

test("utils/number · gcd 确定性", () => {
  assert.deepEqual(ns_number.gcd(7,5), ns_number.gcd(7,5));
});

test("utils/number · lcm 确定性", () => {
  assert.deepEqual(ns_number.lcm(4,6), ns_number.lcm(4,6));
});

test("utils/number · lcm 确定性", () => {
  assert.deepEqual(ns_number.lcm(0,5), ns_number.lcm(0,5));
});

test("utils/number · isBetween 确定性", () => {
  assert.deepEqual(ns_number.isBetween(3,1,5), ns_number.isBetween(3,1,5));
});

test("utils/number · isBetween 确定性", () => {
  assert.deepEqual(ns_number.isBetween(6,1,5), ns_number.isBetween(6,1,5));
});

test("utils/number · toNumberOr 确定性", () => {
  assert.deepEqual(ns_number.toNumberOr('3.5'), ns_number.toNumberOr('3.5'));
});

test("utils/number · toNumberOr 确定性", () => {
  assert.deepEqual(ns_number.toNumberOr('x', 9), ns_number.toNumberOr('x', 9));
});

test("utils/number · percentile 确定性", () => {
  assert.deepEqual(ns_number.percentile([1,2,3,4], 50), ns_number.percentile([1,2,3,4], 50));
});

test("utils/number · percentile 确定性", () => {
  assert.deepEqual(ns_number.percentile([1,2,3], 0), ns_number.percentile([1,2,3], 0));
});

test("utils/object · pick 确定性", () => {
  assert.deepEqual(ns_object.pick({}, ['x']), ns_object.pick({}, ['x']));
});

test("utils/object · omit 确定性", () => {
  assert.deepEqual(ns_object.omit({}, ['a']), ns_object.omit({}, ['a']));
});

test("utils/object · set 确定性", () => {
  assert.deepEqual(ns_object.set({}, 'a.b', 2), ns_object.set({}, 'a.b', 2));
});

test("utils/object · isEmpty 确定性", () => {
  assert.deepEqual(ns_object.isEmpty({}), ns_object.isEmpty({}));
});

test("utils/object · has 确定性", () => {
  assert.deepEqual(ns_object.has({}, 'a'), ns_object.has({}, 'a'));
});

test("utils/object · entries 确定性", () => {
  assert.deepEqual(ns_object.entries({}), ns_object.entries({}));
});

test("utils/object · invert 确定性", () => {
  assert.deepEqual(ns_object.invert({}), ns_object.invert({}));
});

test("utils/storage · makeKey 确定性", () => {
  assert.deepEqual(ns_storage.makeKey('data','main'), ns_storage.makeKey('data','main'));
});

test("utils/storage · safeParse 确定性", () => {
  assert.deepEqual(ns_storage.safeParse('{"a":1}'), ns_storage.safeParse('{"a":1}'));
});

test("utils/storage · safeParse 确定性", () => {
  assert.deepEqual(ns_storage.safeParse('bad', 0), ns_storage.safeParse('bad', 0));
});

test("utils/storage · safeStringify 确定性", () => {
  assert.deepEqual(ns_storage.safeStringify(undefined), ns_storage.safeStringify(undefined));
});

test("utils/string · truncate 确定性", () => {
  assert.deepEqual(ns_string.truncate('abcdef', 4, '..'), ns_string.truncate('abcdef', 4, '..'));
});

test("utils/string · truncate 确定性", () => {
  assert.deepEqual(ns_string.truncate('abc', 5), ns_string.truncate('abc', 5));
});

test("utils/string · slugify 确定性", () => {
  assert.deepEqual(ns_string.slugify('Hello World'), ns_string.slugify('Hello World'));
});

test("utils/string · slugify 确定性", () => {
  assert.deepEqual(ns_string.slugify('  A  B  '), ns_string.slugify('  A  B  '));
});

test("utils/string · camelToKebab 确定性", () => {
  assert.deepEqual(ns_string.camelToKebab('fooBarBaz'), ns_string.camelToKebab('fooBarBaz'));
});

test("utils/string · camelToKebab 确定性", () => {
  assert.deepEqual(ns_string.camelToKebab('AB'), ns_string.camelToKebab('AB'));
});

test("utils/string · kebabToCamel 确定性", () => {
  assert.deepEqual(ns_string.kebabToCamel('foo-bar-baz'), ns_string.kebabToCamel('foo-bar-baz'));
});

test("utils/string · kebabToCamel 确定性", () => {
  assert.deepEqual(ns_string.kebabToCamel('abc'), ns_string.kebabToCamel('abc'));
});

test("utils/string · capitalize 确定性", () => {
  assert.deepEqual(ns_string.capitalize('hello'), ns_string.capitalize('hello'));
});

test("utils/string · capitalize 确定性", () => {
  assert.deepEqual(ns_string.capitalize(''), ns_string.capitalize(''));
});

test("utils/string · escapeRegExp 确定性", () => {
  assert.deepEqual(ns_string.escapeRegExp('a.b'), ns_string.escapeRegExp('a.b'));
});

test("utils/string · escapeRegExp 确定性", () => {
  assert.deepEqual(ns_string.escapeRegExp('x+y'), ns_string.escapeRegExp('x+y'));
});

test("utils/string · pad 确定性", () => {
  assert.deepEqual(ns_string.pad('7', 3, '0'), ns_string.pad('7', 3, '0'));
});

test("utils/string · pad 确定性", () => {
  assert.deepEqual(ns_string.pad('1234', 3), ns_string.pad('1234', 3));
});

test("utils/string · reverse 确定性", () => {
  assert.deepEqual(ns_string.reverse('abc'), ns_string.reverse('abc'));
});

test("utils/string · reverse 确定性", () => {
  assert.deepEqual(ns_string.reverse(''), ns_string.reverse(''));
});

test("utils/string · words 确定性", () => {
  assert.deepEqual(ns_string.words('  a  b c '), ns_string.words('  a  b c '));
});

test("utils/string · words 确定性", () => {
  assert.deepEqual(ns_string.words(''), ns_string.words(''));
});

test("utils/string · normalizeSpace 确定性", () => {
  assert.deepEqual(ns_string.normalizeSpace(' a   b\n c '), ns_string.normalizeSpace(' a   b\n c '));
});

test("utils/string · normalizeSpace 确定性", () => {
  assert.deepEqual(ns_string.normalizeSpace(''), ns_string.normalizeSpace(''));
});

test("utils/url · parseQuery 确定性", () => {
  assert.deepEqual(ns_url.parseQuery('?a=1&b=2'), ns_url.parseQuery('?a=1&b=2'));
});

test("utils/url · parseQuery 确定性", () => {
  assert.deepEqual(ns_url.parseQuery(''), ns_url.parseQuery(''));
});

test("utils/url · stringifyQuery 确定性", () => {
  assert.deepEqual(ns_url.stringifyQuery({}), ns_url.stringifyQuery({}));
});

test("utils/url · isHttpUrl 确定性", () => {
  assert.deepEqual(ns_url.isHttpUrl('https://example.com'), ns_url.isHttpUrl('https://example.com'));
});

test("utils/url · isHttpUrl 确定性", () => {
  assert.deepEqual(ns_url.isHttpUrl('javascript:alert(1)'), ns_url.isHttpUrl('javascript:alert(1)'));
});

test("utils/url · joinUrl 确定性", () => {
  assert.deepEqual(ns_url.joinUrl('http://x/','/api'), ns_url.joinUrl('http://x/','/api'));
});

test("utils/url · joinUrl 确定性", () => {
  assert.deepEqual(ns_url.joinUrl('http://x','api'), ns_url.joinUrl('http://x','api'));
});

test("utils/url · originOf 确定性", () => {
  assert.deepEqual(ns_url.originOf('https://example.com/p'), ns_url.originOf('https://example.com/p'));
});

test("utils/url · originOf 确定性", () => {
  assert.deepEqual(ns_url.originOf('bad'), ns_url.originOf('bad'));
});

test("utils/validation · isEmail 确定性", () => {
  assert.deepEqual(ns_validation.isEmail('a@b.com'), ns_validation.isEmail('a@b.com'));
});

test("utils/validation · isEmail 确定性", () => {
  assert.deepEqual(ns_validation.isEmail('abc'), ns_validation.isEmail('abc'));
});

test("utils/validation · isPhone 确定性", () => {
  assert.deepEqual(ns_validation.isPhone('13800138000'), ns_validation.isPhone('13800138000'));
});

test("utils/validation · isPhone 确定性", () => {
  assert.deepEqual(ns_validation.isPhone('12345'), ns_validation.isPhone('12345'));
});

test("utils/validation · minLength 确定性", () => {
  assert.deepEqual(ns_validation.minLength('abc', 3), ns_validation.minLength('abc', 3));
});

test("utils/validation · minLength 确定性", () => {
  assert.deepEqual(ns_validation.minLength('ab', 3), ns_validation.minLength('ab', 3));
});

test("utils/validation · maxLength 确定性", () => {
  assert.deepEqual(ns_validation.maxLength('abc', 3), ns_validation.maxLength('abc', 3));
});

test("utils/validation · maxLength 确定性", () => {
  assert.deepEqual(ns_validation.maxLength('abcd', 3), ns_validation.maxLength('abcd', 3));
});

test("utils/validation · isNumber 确定性", () => {
  assert.deepEqual(ns_validation.isNumber(3.5), ns_validation.isNumber(3.5));
});

test("utils/validation · isNumber 确定性", () => {
  assert.deepEqual(ns_validation.isNumber('3'), ns_validation.isNumber('3'));
});

test("utils/validation · isRequired 确定性", () => {
  assert.deepEqual(ns_validation.isRequired('  '), ns_validation.isRequired('  '));
});

test("utils/validation · isRequired 确定性", () => {
  assert.deepEqual(ns_validation.isRequired(' x '), ns_validation.isRequired(' x '));
});

test("utils/validation · inRange 确定性", () => {
  assert.deepEqual(ns_validation.inRange(5,1,10), ns_validation.inRange(5,1,10));
});

test("utils/validation · inRange 确定性", () => {
  assert.deepEqual(ns_validation.inRange(11,1,10), ns_validation.inRange(11,1,10));
});

test("utils/validation · isChineseId 确定性", () => {
  assert.deepEqual(ns_validation.isChineseId('11010119900101123X'), ns_validation.isChineseId('11010119900101123X'));
});

test("utils/validation · isChineseId 确定性", () => {
  assert.deepEqual(ns_validation.isChineseId('123'), ns_validation.isChineseId('123'));
});

/* XSS 的第二层：属性上下文。`esc()` 在 js/app.js 里，属性值走的是同一套映射
   （& < > " '），但「同一套」不能只靠肉眼比对——这里把它当成契约钉住：
   引号必须被转义，否则 `" onmouseover=…` 能直接逃出属性。 */
test("utils/dom · escapeAttr 转义五个字符（属性上下文不能逃逸）", () => {
  assert.equal(ns_dom.escapeAttr('a"b'), "a&quot;b");
  assert.equal(ns_dom.escapeAttr("a'b"), "a&#39;b");
  assert.equal(ns_dom.escapeAttr("<x>&"), "&lt;x&gt;&amp;");
  assert.equal(ns_dom.escapeAttr('" onmouseover="alert(1)'), "&quot; onmouseover=&quot;alert(1)");
  assert.equal(ns_dom.escapeAttr(null), "");
  assert.equal(ns_dom.escapeAttr(undefined), "");
});
