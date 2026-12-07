/**
 * rules — 检查与 lint 共用的纯函数规则集
 * 纯函数、无 IO，便于用 node:test 直接测。
 */

/** 疑似凭据：宁可误报，也不放过进仓库的密钥 */
export const SECRET_PATTERNS = [
  { name: "OpenAI 风格密钥", re: /\bsk-[A-Za-z0-9]{20,}/ },
  { name: "AWS Access Key", re: /\bAKIA[0-9A-Z]{16}\b/ },
  { name: "Google API Key", re: /\bAIza[0-9A-Za-z_-]{35}\b/ },
  { name: "JWT 令牌", re: /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\./ },
  { name: "私钥块", re: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/ },
  { name: "service_role 密钥", re: /service_role["']?\s*[:=]\s*["'][A-Za-z0-9._-]{20,}/ },
];

/** 返回命中的规则名列表；空数组表示干净 */
export function scanSecrets(text) {
  const hits = [];
  for (const p of SECRET_PATTERNS) {
    if (p.re.test(text)) hits.push(p.name);
  }
  return hits;
}

/**
 * 用户可写入的文本字段：这些值进 innerHTML 前必须转义。
 * `body` / `content` 只认属性访问（`t.body`）；裸标识符在本项目里是承载已转义
 * HTML 的中间变量（`${body}` 拼表格），按字段处理会制造误报。
 */
const USER_TEXT_FIELD =
  /(?:\.(title|name|desc|description|content|comment|comments|label|username|email|message|summary|hint|reason|remark|author|note|notes|body)\b)|(?:(?:^|[^.\w$])(title|name|desc|description|comment|comments|label|username|email|message|summary|hint|reason|remark|author|note|notes)\b)/;

/** 已转义 / 明确不产出文本的写法：调用转义函数，或取色类辅助函数 */
const ESCAPED_CALL = /\b(?:esc|escAttr|escapeAttr|escapeHtml|escapeText)\s*\(/;
const NON_TEXT_CALL = /\b(?:avatarColor|\w+Color)\s*\(/;

/** 从 = 之后读到表达式结束（深度 0 的 ; 或换行） */
function readExpression(text, from) {
  let depth = 0;
  let quote = null;
  let i = from;
  for (; i < text.length; i += 1) {
    const c = text[i];
    if (quote) {
      if (c === "\\") {
        i += 1;
        continue;
      }
      if (c === quote) quote = null;
      continue;
    }
    if (c === '"' || c === "'" || c === "`") {
      quote = c;
      continue;
    }
    if (c === "(" || c === "[" || c === "{") depth += 1;
    else if (c === ")" || c === "]" || c === "}") {
      depth -= 1;
      if (depth < 0) break;
    } else if ((c === ";" || c === "\n") && depth === 0) break;
  }
  return text.slice(from, i);
}

/**
 * 抽出模板字面量里的 `${...}`。
 * 跳过 `const x = \`...\`` 这种「先拼到变量」的模板：它的转义责任在真正的插值处，
 * 在这里追究只会制造误报。
 */
function templateInterpolations(expr) {
  const out = [];
  let i = 0;
  while (i < expr.length) {
    if (expr[i] !== "`") {
      i += 1;
      continue;
    }
    const before = expr.slice(Math.max(0, i - 40), i);
    const isVariableHold = /(?:const|let|var)\s+[\w$]+\s*=\s*$/.test(before);
    let j = i + 1;
    while (j < expr.length) {
      const c = expr[j];
      if (c === "\\") {
        j += 2;
        continue;
      }
      if (c === "`") {
        j += 1;
        break;
      }
      if (c === "$" && expr[j + 1] === "{") {
        let depth = 1;
        let k = j + 2;
        let quote = null;
        for (; k < expr.length; k += 1) {
          const d = expr[k];
          if (quote) {
            if (d === "\\") k += 1;
            else if (d === quote) quote = null;
            continue;
          }
          if (d === '"' || d === "'" || d === "`") quote = d;
          else if (d === "{") depth += 1;
          else if (d === "}") {
            depth -= 1;
            if (depth === 0) break;
          }
        }
        if (!isVariableHold) out.push({ at: j, expr: expr.slice(j + 2, k) });
        j = k + 1;
        continue;
      }
      j += 1;
    }
    i = j;
  }
  return out;
}

/** 插值内容是否构成「未转义的用户文本」 */
function looksUnescaped(expr) {
  if (ESCAPED_CALL.test(expr)) return false;
  if (NON_TEXT_CALL.test(expr)) return false;
  // 本项目常量表一律大写命名，值由代码写死：CONF_MAP[x].label、KIND_META[k].label 不是用户输入
  if (/^[A-Z][A-Z0-9_]*(?:\s*\[|\.)/.test(expr.trim())) return false;
  // 去掉普通字符串字面量：`s.dir === "desc"` 里的 desc 是取值不是字段
  const bare = expr.replace(/"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'/g, '""');
  return USER_TEXT_FIELD.test(bare);
}

/**
 * innerHTML / outerHTML 赋值的转义闸门。
 *
 * 只回答一个能判定的事：赋给 innerHTML 的模板里，某个插值直接引用了用户可写的文本字段，
 * 而该插值本身没有调用 esc() —— 报错。它不认识「先拼到变量、再在插值处 esc()」的写法，
 * 那种写法在 const 声明处跳过、在真正的插值处放过。
 * 规则宁可漏报也不制造误报：误报会让人整体忽略告警，比没有规则更糟。
 */
export function scanInnerHtml(text) {
  const issues = [];
  const assign = /\.(innerHTML|outerHTML)\s*\+?=/g;
  let m;
  while ((m = assign.exec(text))) {
    const from = assign.lastIndex;
    const expr = readExpression(text, from);
    for (const hit of templateInterpolations(expr)) {
      if (!looksUnescaped(hit.expr)) continue;
      const line = text.slice(0, from + hit.at).split("\n").length;
      const shown = hit.expr.trim().replace(/\s+/g, " ").slice(0, 40);
      issues.push({ line, rule: "esc-html", message: `innerHTML 插值未转义：\${${shown}}` });
    }
  }
  return issues;
}

/** 占位模块必须在文件头自报家门，否则视为「第二种写法」 */
export function isMarkedPlaceholder(text) {
  const head = text.split("\n").slice(0, 12).join("\n");
  return /占位|@placeholder|TODO\(placeholder\)/.test(head);
}

/** 语法结构类规则：按行检查，返回 [{line, rule, message}] */
const LINE_RULES = [
  {
    rule: "no-var",
    test: (line) => /(^|[^.\w$])var\s+[A-Za-z_$]/.test(line),
    message: "使用 let / const，不要用 var",
  },
  {
    rule: "no-debugger",
    test: (line) => /\bdebugger\b/.test(line),
    message: "提交前删除 debugger",
  },
  {
    rule: "no-eval",
    test: (line) => /\beval\s*\(|new\s+Function\s*\(/.test(line),
    allow: (opts) => opts.allowEval,
    message: "禁止动态执行字符串",
  },
  {
    rule: "eqeqeq",
    test: (line) => {
      const flat = line.replace(/\s+/g, " ");
      // 先去掉字符串字面量：操作符表、提示文案里的 "!=" 不是松等号
      const noStrings = flat.replace(/"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`/g, '""');
      const code = noStrings.replace(/(^|\s)\/\/.*$/, "$1");
      const loose = code.match(/[^=!<>]==(?!=)|[^!]!=(?!=)/g) || [];
      if (!loose.length) return false;
      return !/[=!]=\s*null\b/.test(code);
    },
    message: "使用 === / !==（== null 除外）",
  },
  {
    rule: "no-tabs",
    test: (line) => line.includes("\t"),
    message: "缩进用 2 空格，不用制表符",
  },
  {
    rule: "no-trailing-space",
    test: (line) => /\s+$/.test(line),
    message: "行尾不要留空白",
  },
];

/** allowConsoleLog：测试与工具脚本允许 console.log；allowEval：CDP 驱动允许 eval 方法 */
export function lintText(text, { allowConsoleLog = false, allowEval = false } = {}) {
  const issues = [];
  const lines = text.replace(/\r\n?/g, "\n").split("\n");
  lines.forEach((line, i) => {
    for (const r of LINE_RULES) {
      if (r.allow && r.allow({ allowEval })) continue;
      if (r.test(line)) issues.push({ line: i + 1, rule: r.rule, message: r.message });
    }
    if (!allowConsoleLog && /console\.log\s*\(/.test(line)) {
      issues.push({ line: i + 1, rule: "no-console-log", message: "用 toast 或 console.error / warn，不要留调试输出" });
    }
  });
  for (const name of scanSecrets(text)) {
    issues.push({ line: 0, rule: "no-secret", message: `疑似凭据：${name}` });
  }
  for (const hit of scanInnerHtml(text)) {
    issues.push(hit);
  }
  return issues;
}

/** 代码规模口径：只算 .js / .css / .html */
export function countCodeLines(text) {
  return text.split("\n").length;
}

/* ---------- 纯逻辑层护栏 ----------
   「js/lib 是纯逻辑，不碰 DOM、不发网络」原来只是文档里的一句话，谁都能顺手
   写一句 localStorage.getItem 而没人拦。这里把它变成可执行判据：

   1. PURE_API：出现 document. / window. / localStorage. / fetch( 这类宿主 API；
   2. 依赖方向：纯层只能 import js/lib 内部的相对路径，既不能往上摸到
      js/app.js，也不能引 npm 包（那会打破零依赖）。

   两个都要求「标识符后面必须跟点或左括号」。理由：`movingAverage(values, window)`
   的形参就叫 window，`"word/document.xml"` 是字符串——按裸词匹配会把这两处
   误判成违规，规则上线第一天就会被人关掉。字符串先剥掉，标识符必须带成员
   访问或调用才算数。 */
const PURE_API =
  /(?:^|[^.\w$"'`])(document|window|localStorage|sessionStorage|indexedDB|navigator|XMLHttpRequest|WebSocket|requestAnimationFrame)\s*[.(]/;

const STRING_LITERAL = /"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`/g;

function stripStrings(line) {
  return line.replace(STRING_LITERAL, '""');
}

function isCommentLine(line) {
  const t = line.trim();
  return t.startsWith("//") || t.startsWith("*") || t.startsWith("/*");
}

/** 纯逻辑层里的宿主 API 调用：返回 [{ line, token }] */
export function scanPureApi(text) {
  const hits = [];
  text.replace(/\r\n?/g, "\n").split("\n").forEach((line, i) => {
    if (isCommentLine(line)) return;
    const m = stripStrings(line).match(PURE_API);
    if (m) hits.push({ line: i + 1, token: m[1] });
  });
  return hits;
}

/** 抓出所有 import / export … from 的目标：返回 [{ line, spec }] */
export function scanImports(text) {
  const hits = [];
  text.replace(/\r\n?/g, "\n").split("\n").forEach((line, i) => {
    if (isCommentLine(line)) return;
    const m = line.match(/(?:^|\s)(?:import|export)\s+(?:[^"';]*?\sfrom\s+)?["']([^"']+)["']/);
    if (m) hits.push({ line: i + 1, spec: m[1] });
  });
  return hits;
}

