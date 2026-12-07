/**
 * css-colors — 颜色字面量扫描与基线比对
 *
 * 项目约定：颜色只能来自 `var(--token)`，字面量只允许出现在 `:root` 的令牌定义里。
 * 但 `css/style.css` 有两万多行，历史样式确实写了 100 多处字面量（图例、渐变、甘特填充）。
 * 如果规则写成「出现字面量就报错」，第一天就会红 100 多次，然后被人关掉——那等于没规则。
 *
 * 所以采用「基线冻结」：把当前已存在的字面量与次数存进 `color-baseline.json`，
 * 闸门只拦**超出基线的新增**。老账不动，新账一笔都不许记。要清理旧字面量时，
 * 改完跑 `node scripts/color-baseline.mjs --update` 把基线调低，数字只会越来越小。
 */
const HEX = /#[0-9a-fA-F]{3,8}\b/g;
const RGB = /\brgba?\([^)]*\)/g;

/** 自定义属性声明是令牌定义，字面量本来就该写在那里 */
const TOKEN_DECL = /^\s*--[\w-]+\s*:/;

export function normalizeLiteral(raw) {
  return raw.toLowerCase().replace(/\s+/g, "");
}

/** 扫出颜色字面量：[{ line, literal }]；跳过注释行与令牌声明行 */
export function scanColorLiterals(text) {
  const hits = [];
  text.replace(/\r\n?/g, "\n").split("\n").forEach((line, i) => {
    const trimmed = line.trim();
    if (trimmed.startsWith("/*") || trimmed.startsWith("*")) return;
    if (TOKEN_DECL.test(line)) return;
    for (const re of [HEX, RGB]) {
      re.lastIndex = 0;
      for (const m of line.matchAll(re)) {
        // 注释尾巴里的色值也算：它不会被渲染，但会让人以为改了
        hits.push({ line: i + 1, literal: normalizeLiteral(m[0]) });
      }
    }
  });
  return hits;
}

export function countLiterals(hits) {
  const counts = new Map();
  for (const h of hits) counts.set(h.literal, (counts.get(h.literal) || 0) + 1);
  return counts;
}

/**
 * 与基线比对：返回超出基线的具体位置。
 * 同一个字面量基线里有 12 次，现在 13 次，只报「第 13 次」那几行，不报已有的 12 次。
 */
export function diffAgainstBaseline(hits, baseline) {
  const counts = countLiterals(hits);
  const over = [];
  const seen = new Map();
  for (const h of hits) {
    const allowed = baseline[h.literal] || 0;
    const n = (seen.get(h.literal) || 0) + 1;
    seen.set(h.literal, n);
    if (n > allowed) over.push({ line: h.line, literal: h.literal, allowed });
  }
  const removed = Object.keys(baseline).filter((k) => (counts.get(k) || 0) < baseline[k]);
  return { over, removed };
}

/** 生成基线：字面量 → 次数，键按字母序，便于 diff 稳定 */
export function toBaseline(hits) {
  const counts = countLiterals(hits);
  const out = {};
  for (const key of [...counts.keys()].sort()) out[key] = counts.get(key);
  return out;
}
