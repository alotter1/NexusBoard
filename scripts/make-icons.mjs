#!/usr/bin/env node
/**
 * make-icons — 生成 PWA 图标（零依赖）
 *
 * 为什么自己画：manifest 要求 PNG 图标（192 / 512），而项目约束是零第三方依赖，
 * 不能引 sharp / canvas。这里只用 `node:zlib` 压缩像素，CRC32 复用导出模块里
 * 那份已经过标准向量验证的实现，避免第二套实现。
 *
 * 图形沿用 index.html 里的内联 favicon：圆角方块 + 白色 N。
 * 先在 4 倍尺寸上着色再降采样，得到抗锯齿边缘（不做这一步，圆角和斜线全是锯齿）。
 *
 * 用法：node scripts/make-icons.mjs
 * 只读参数：无。产物固定写到 icons/ 下，字节可复现——同一版本 node 跑两次完全一致。
 */
import { deflateSync } from "node:zlib";
import { writeFileSync, mkdirSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { crc32 } from "../js/lib/export-xlsx.js";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const OUT_DIR = join(ROOT, "icons");

/** 品牌色，与 css/style.css 的 --primary 一致 */
const BRAND = [0x5b, 0x6e, 0xf5];
const WHITE = [0xff, 0xff, 0xff];

/** 设计稿按 64×64 画，跟 favicon 的 viewBox 同一坐标系 */
const DESIGN = 64;
const SS = 4; // 超采样倍数

/** 圆角矩形：把点夹到内矩形上，距离不超过半径即在形状内（直边与圆角用同一判据） */
function inRoundedRect(x, y, size, radius) {
  if (x < 0 || y < 0 || x > size || y > size) return false;
  const cx = Math.min(Math.max(x, radius), size - radius);
  const cy = Math.min(Math.max(y, radius), size - radius);
  return Math.hypot(x - cx, y - cy) <= radius;
}

/** 点到线段的距离：粗线按「距离 ≤ 半宽」上色，端点天然是圆的 */
function distToSegment(px, py, ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  const len2 = dx * dx + dy * dy;
  const t = len2 === 0 ? 0 : Math.min(1, Math.max(0, ((px - ax) * dx + (py - ay) * dy) / len2));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

/** favicon 里那条 N：左竖、斜下、右竖 */
const N_STROKES = [
  [20, 46, 20, 18],
  [20, 18, 44, 46],
  [44, 46, 44, 18],
];
const STROKE_HALF = 3.5;

/**
 * 渲染一张图标，返回 RGBA 像素（未压缩）。
 * @param {number} size 边长（像素）
 * @param {{ maskable?: boolean }} options maskable 版本铺满方形并把图形缩小到安全区内
 */
export function renderIcon(size, options = {}) {
  const { maskable = false } = options;
  const big = size * SS;
  const scale = big / DESIGN;
  const px = new Uint8Array(big * big * 4);

  // maskable：平台会自己裁形状，所以不画圆角；图形缩到 62%，留在安全区内
  const shapeScale = maskable ? 0.62 : 1;
  const shapeOffset = (DESIGN * (1 - shapeScale)) / 2;
  const radius = maskable ? 0 : 14;

  for (let y = 0; y < big; y += 1) {
    for (let x = 0; x < big; x += 1) {
      const dx = (x + 0.5) / scale;
      const dy = (y + 0.5) / scale;
      const i = (y * big + x) * 4;

      // 背景
      if (maskable || inRoundedRect(dx, dy, DESIGN, radius)) {
        px[i] = BRAND[0];
        px[i + 1] = BRAND[1];
        px[i + 2] = BRAND[2];
        px[i + 3] = 255;
      }

      // 图形（换算到缩放后的坐标系）
      const gx = (dx - shapeOffset) / shapeScale;
      const gy = (dy - shapeOffset) / shapeScale;
      const onStroke = N_STROKES.some(
        ([ax, ay, bx, by]) => distToSegment(gx, gy, ax, ay, bx, by) <= STROKE_HALF
      );
      if (onStroke) {
        px[i] = WHITE[0];
        px[i + 1] = WHITE[1];
        px[i + 2] = WHITE[2];
        px[i + 3] = 255;
      }
    }
  }
  return downsample(px, big, size, SS);
}

/** 盒式降采样：超采样点平均，得到边缘的过渡色 */
function downsample(src, bigSize, size, factor) {
  const out = new Uint8Array(size * size * 4);
  const area = factor * factor;
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      let r = 0;
      let g = 0;
      let b = 0;
      let a = 0;
      for (let sy = 0; sy < factor; sy += 1) {
        for (let sx = 0; sx < factor; sx += 1) {
          const i = ((y * factor + sy) * bigSize + (x * factor + sx)) * 4;
          const alpha = src[i + 3] / 255;
          r += src[i] * alpha;
          g += src[i + 1] * alpha;
          b += src[i + 2] * alpha;
          a += src[i + 3];
        }
      }
      const o = (y * size + x) * 4;
      const cov = a / area; // 平均覆盖度 0~255
      const wsum = a / 255 || 1; // 按覆盖度加权，避免透明边缘拉暗颜色
      out[o] = Math.round(r / wsum);
      out[o + 1] = Math.round(g / wsum);
      out[o + 2] = Math.round(b / wsum);
      out[o + 3] = Math.round(cov);
    }
  }
  return out;
}

/** 打包成 PNG（8 位 RGBA，逐行 filter 0） */
export function encodePng(rgba, size) {
  const raw = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y += 1) {
    raw[y * (size * 4 + 1)] = 0;
    Buffer.from(rgba.buffer, rgba.byteOffset + y * size * 4, size * 4).copy(raw, y * (size * 4 + 1) + 1);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // 位深
  ihdr[9] = 6; // 颜色类型：RGB + Alpha
  ihdr[10] = 0; // 压缩方法
  ihdr[11] = 0; // 滤波方法
  ihdr[12] = 0; // 非隔行
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

function chunk(type, data) {
  const head = Buffer.alloc(4);
  head.writeUInt32BE(data.length, 0);
  const body = Buffer.concat([Buffer.from(type, "latin1"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body) >>> 0, 0);
  return Buffer.concat([head, body, crc]);
}

const TARGETS = [
  { file: "icon-192.png", size: 192, maskable: false },
  { file: "icon-512.png", size: 512, maskable: false },
  { file: "icon-maskable-512.png", size: 512, maskable: true },
];

function main() {
  mkdirSync(OUT_DIR, { recursive: true });
  for (const t of TARGETS) {
    const bytes = encodePng(renderIcon(t.size, { maskable: t.maskable }), t.size);
    writeFileSync(join(OUT_DIR, t.file), bytes);
    console.info(`icons/${t.file} · ${t.size}×${t.size} · ${bytes.length} 字节`);
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
