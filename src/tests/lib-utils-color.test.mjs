import test from "node:test";
import assert from "node:assert/strict";
import { hexToRgb, rgbToHex, isHexColor, relativeLuminance, contrastRatio, mix, invert, isDark, withAlpha } from "../utils/color.js";

test("color.hexToRgb 用例1：#RRGGBB 转 {r,g,b}", () => {
  assert.deepEqual(hexToRgb('#ff0000'), {'r':255,'g':0,'b':0});
});

test("color.hexToRgb 用例2：#RRGGBB 转 {r,g,b}", () => {
  assert.deepEqual(hexToRgb('#abc'), {'r':170,'g':187,'b':204});
});

test("color.hexToRgb 用例3：#RRGGBB 转 {r,g,b}", () => {
  assert.deepEqual(hexToRgb('x'), null);
});

test("color.rgbToHex 用例1：RGB 转 #RRGGBB", () => {
  assert.deepEqual(rgbToHex(255,0,0), '#ff0000');
});

test("color.rgbToHex 用例2：RGB 转 #RRGGBB", () => {
  assert.deepEqual(rgbToHex(0,0,0), '#000000');
});

test("color.isHexColor 用例1：是否为合法十六进制颜色", () => {
  assert.deepEqual(isHexColor('#fff'), true);
});

test("color.isHexColor 用例2：是否为合法十六进制颜色", () => {
  assert.deepEqual(isHexColor('red'), false);
});

test("color.relativeLuminance 用例1：WCAG 相对亮度", () => {
  assert.deepEqual(relativeLuminance({r:0,g:0,b:0}) < relativeLuminance({r:255,g:255,b:255}), true);
});

test("color.contrastRatio 用例1：两颜色对比度（1~21）", () => {
  assert.deepEqual(Math.round(contrastRatio({r:0,g:0,b:0},{r:255,g:255,b:255})), 21);
});

test("color.mix 用例1：按比例混合两个 RGB 颜色", () => {
  assert.deepEqual(mix({r:0,g:0,b:0},{r:100,g:100,b:100},0.5), {'r':50,'g':50,'b':50});
});

test("color.invert 用例1：反色", () => {
  assert.deepEqual(invert({r:0,g:0,b:0}), {'r':255,'g':255,'b':255});
});

test("color.isDark 用例1：是否偏暗（亮度 < 0.5）", () => {
  assert.deepEqual(isDark({r:0,g:0,b:0}), true);
});

test("color.isDark 用例2：是否偏暗（亮度 < 0.5）", () => {
  assert.deepEqual(isDark({r:255,g:255,b:255}), false);
});

test("color.withAlpha 用例1：生成 rgba 字符串", () => {
  assert.deepEqual(withAlpha({r:255,g:0,b:0},0.5), 'rgba(255, 0, 0, 0.5)');
});
