/**
 * agents-consistency — AGENTS 与运行时事实的一致性校验（纯函数）
 *
 * 只做字符串解析与比较，不读文件、不碰 DOM。调用方负责把文件内容传进来。
 * 守的是五件最容易漂移的事：视图数、快照版本、本地端口、E2E 条数、占位行加总。
 */

const CN_DIGITS = {
  零: 0,
  一: 1,
  二: 2,
  两: 2,
  三: 3,
  四: 4,
  五: 5,
  六: 6,
  七: 7,
  八: 8,
  九: 9,
};

/** 把「十」「九」「12」这类数量词转成数字；不认识返回 null。 */
export function toNumber(raw) {
  const s = String(raw).trim();
  if (/^\d+$/.test(s)) return Number(s);
  if (s === "十") return 10;
  if (s.startsWith("十")) {
    const tail = CN_DIGITS[s[1]];
    return tail === undefined ? null : 10 + tail;
  }
  const i = s.indexOf("十");
  if (i > 0) {
    const head = CN_DIGITS[s[i - 1]];
    const tail = i + 1 < s.length ? CN_DIGITS[s[i + 1]] : 0;
    if (head === undefined || tail === undefined || head === 0) return null;
    return head * 10 + tail;
  }
  return CN_DIGITS[s] ?? null;
}

/** 统计 index.html 中不同的 data-view 值。 */
export function countDataViews(html) {
  const views = new Set();
  for (const m of String(html).matchAll(/data-view\s*=\s*["']([^"']+)["']/g)) {
    views.add(m[1]);
  }
  return { count: views.size, views: [...views].sort() };
}

/** 从各 AGENTS 文本里抽出「N 个视图 / N 视图」声明。 */
export function extractViewClaims(texts) {
  const claims = [];
  for (const [file, text] of Object.entries(texts)) {
    for (const m of String(text).matchAll(/([一二三四五六七八九十两\d]+)\s*个?视图/g)) {
      const count = toNumber(m[1]);
      if (count !== null) claims.push({ file, count, raw: m[0] });
    }
  }
  return claims;
}

/** 从根文件与 js/AGENTS 抽出「version 当前为 N」。 */
export function extractVersionClaims(texts) {
  const claims = [];
  for (const [file, text] of Object.entries(texts)) {
    for (const m of String(text).matchAll(/version`?\s*当前为\s*\**\s*(\d+)/g)) {
      claims.push({ file, version: Number(m[1]), raw: m[0] });
    }
  }
  return claims;
}

/** 从文档里抽出 localhost:N。 */
export function extractDocPorts(texts) {
  const claims = [];
  for (const [file, text] of Object.entries(texts)) {
    for (const m of String(text).matchAll(/localhost:(\d+)/g)) {
      claims.push({ file, port: Number(m[1]), raw: m[0] });
    }
  }
  return claims;
}

/** 从 serve.mjs 源码抽出 START_PORT 默认值。 */
export function extractServePort(source) {
  const m = String(source).match(/START_PORT\s*=\s*Number\(process\.env\.PORT\s*\|\|\s*(\d+)\)/);
  return m ? Number(m[1]) : null;
}

/** 从文档里抽出 E2E 条数声明；只认明确写「E2E / 端到端 / test:e2e / 用例」的句子。 */
export function extractE2eClaims(texts) {
  const claims = [];
  const patterns = [
    /(?:E2E|端到端|test:e2e)[^\n]{0,40}?(\d+)\s*\/\s*(\d+)/gi,
    /要求\s*(\d+)\s*\/\s*(\d+)\s*通过/g,
    /\*\*(\d+)\s*项\*\*用例/g,
    /\*\*(\d+)\*\*\s*个端到端用例/g,
  ];
  for (const [file, text] of Object.entries(texts)) {
    const seen = new Set();
    for (const re of patterns) {
      for (const m of String(text).matchAll(re)) {
        const count = Number(m[1]);
        if (!count || seen.has(count)) continue;
        seen.add(count);
        claims.push({ file, count, raw: m[0] });
      }
    }
  }
  return claims;
}

/** 从分级文件里抽出「N 个模块……各约 M 行」的占位估算，返回加总。 */
export function extractPlaceholderSums(texts) {
  const claims = [];
  for (const [file, text] of Object.entries(texts)) {
    for (const m of String(text).matchAll(/(\d+)\s*个(?:数据|工具)?模块[^。\n]{0,240}?各约\s*(\d+)\s*行/g)) {
      const modules = Number(m[1]);
      const each = Number(m[2]);
      claims.push({ file, modules, each, sum: modules * each, raw: m[0] });
    }
  }
  return claims;
}

/**
 * 从「工具链规则 8、查询表达式 16、……」这一串分解里抽出各项条数。
 * 返回 { total, parts, sum }；total 取「N 条」声明，parts 为逐项数字。
 */
export function extractUnitBreakdown(text) {
  const str = String(text);
  const totalMatch = str.match(/(\d+)\s*条/);
  const total = totalMatch ? Number(totalMatch[1]) : null;
  let detail = "";
  if (totalMatch) {
    const after = str.slice(totalMatch.index + totalMatch[0].length);
    const seg = after.match(/^[）)]?\s*[—–-]*\s*([^\n。]+)/);
    detail = seg ? seg[1] : "";
  }
  // 每项形如「工具链规则 8」「MySQL 协议 19（含 TLS）」，取段内最后一个整数。
  const parts = detail
    .split(/[、，]/)
    .map((seg) => {
      const nums = seg.match(/\d+/g);
      return nums && nums.length ? Number(nums[nums.length - 1]) : null;
    })
    .filter((n) => n !== null);
  return {
    total,
    parts,
    sum: parts.reduce((a, b) => a + b, 0),
  };
}

/** 从 Markdown 表格里抽出反引号包裹的文件名（js/lib AGENTS 表格用）。 */
export function extractTableFiles(text) {
  const files = [];
  for (const m of String(text).matchAll(/^\|\s*`([^`]+\.(?:js|mjs))`\s*\|/gm)) {
    files.push(m[1]);
  }
  return files;
}

/**
 * 统一校验。所有输入都是纯数据，便于在 node --test 里逐条复现。
 * @returns {{ok:boolean, problems:string[], metrics:object}}
 */
export function validateConsistency(input) {
  const {
    viewCount,
    viewTexts = {},
    versionTexts = {},
    docPortTexts = {},
    servePort,
    e2eTotal,
    e2eTexts = {},
    placeholderTexts = {},
    codeTotal,
    unitBreakdownText = "",
    unitActualTotal,
    libTableFiles = [],
    libActualFiles = [],
    specCount,
    specClaims = {},
    changeCount,
    changeClaims = {},
    acCount,
    acClaims = {},
  } = input;

  const problems = [];
  const viewClaims = extractViewClaims(viewTexts);
  const versionClaims = extractVersionClaims(versionTexts);
  const portClaims = extractDocPorts(docPortTexts);
  const e2eClaims = extractE2eClaims(e2eTexts);
  const placeholderClaims = extractPlaceholderSums(placeholderTexts);

  for (const c of viewClaims) {
    if (c.count !== viewCount) {
      problems.push(`视图数漂移：${c.file} 写 ${c.count}，index.html 实际 ${viewCount}`);
    }
  }

  const versions = [...new Set(versionClaims.map((c) => c.version))];
  if (versions.length > 1) {
    problems.push(`快照版本不一致：${versionClaims.map((c) => `${c.file}=${c.version}`).join(" / ")}`);
  }

  if (servePort === null || servePort === undefined) {
    problems.push("无法从 scripts/serve.mjs 解析 START_PORT 默认值");
  } else {
    for (const c of portClaims) {
      if (c.port !== servePort) {
        problems.push(`端口漂移：${c.file} 写 ${c.port}，启动器实际 ${servePort}`);
      }
    }
  }

  for (const c of e2eClaims) {
    if (c.count !== e2eTotal) {
      problems.push(`E2E 条数漂移：${c.file} 写 ${c.count}，报告实际 ${e2eTotal}`);
    }
  }

  const placeholderSum = placeholderClaims.reduce((a, c) => a + c.sum, 0);
  if (codeTotal > 0 && placeholderSum > codeTotal) {
    problems.push(`占位行数加总 ${placeholderSum} 超过代码总量 ${codeTotal}`);
  }

  /* 扩展护栏：单测分解加总 = 声明总数 = 实际总数 */
  const breakdown = extractUnitBreakdown(unitBreakdownText);
  if (breakdown.total !== null && breakdown.sum !== breakdown.total) {
    problems.push(`单测分解加总 ${breakdown.sum} ≠ 声明总数 ${breakdown.total}`);
  }
  if (unitActualTotal > 0 && breakdown.total !== null && breakdown.total !== unitActualTotal) {
    problems.push(`单测声明总数 ${breakdown.total} ≠ 实际用例 ${unitActualTotal}`);
  }
  if (unitActualTotal > 0 && breakdown.sum !== unitActualTotal) {
    problems.push(`单测分解加总 ${breakdown.sum} ≠ 实际用例 ${unitActualTotal}`);
  }

  /* 扩展护栏：js/lib AGENTS 表格文件集合 = 实际文件集合 */
  if (libActualFiles.length > 0) {
    const tableSet = new Set(libTableFiles);
    const actualSet = new Set(libActualFiles);
    const missing = libActualFiles.filter((f) => !tableSet.has(f));
    const extraFiles = libTableFiles.filter((f) => !actualSet.has(f));
    if (missing.length || extraFiles.length) {
      problems.push(
        `js/lib 表格与文件不符：表格缺 ${missing.join("、") || "无"}；表格多 ${extraFiles.join("、") || "无"}`
      );
    }
  }

  /* 扩展护栏：规格数 / 变更数 / AC 数的跨文件声明一致 */
  for (const [file, count] of Object.entries(specClaims)) {
    if (count !== specCount) {
      problems.push(`规格数量漂移：${file} 写 ${count}，实际 ${specCount}`);
    }
  }
  for (const [file, count] of Object.entries(changeClaims)) {
    if (count !== changeCount) {
      problems.push(`变更记录数量漂移：${file} 写 ${count}，实际 ${changeCount}`);
    }
  }
  for (const [file, count] of Object.entries(acClaims)) {
    if (count !== acCount) {
      problems.push(`AC 数量漂移：${file} 写 ${count}，矩阵实际 ${acCount}`);
    }
  }

  return {
    ok: problems.length === 0,
    problems,
    metrics: {
      viewCount,
      viewClaims: viewClaims.length,
      versions,
      servePort,
      portClaims: portClaims.length,
      e2eTotal,
      e2eClaims: e2eClaims.length,
      placeholderSum,
      codeTotal,
      unitBreakdown: breakdown,
      unitActualTotal,
      libTableCount: libTableFiles.length,
      libActualCount: libActualFiles.length,
      specCount,
      changeCount,
      acCount,
    },
  };
}
