/**
 * html-structure — 静态页面结构校验
 *
 * 为什么需要它：`docs/编程代理九章精读.html` 里曾有一个 `<div class="callout">`
 * 少了闭合标签，浏览器自动收尾后页面看着正常，验收时谁也不会发现。
 * 同类问题（重复 id、目录指向不存在的锚点）都是「肉眼看不出、机器一查就有」。
 *
 * 只做静态判断：不解析 CSS、不执行脚本，把 `<script>` / `<style>` / 注释整段剔除，
 * 剩下的标签按栈配对。因此它不会把 JS 字符串里的 `<div>` 误当成标签。
 */

/** 自闭合标签：HTML 里没有结束标签，遇到不压栈 */
const VOID_TAGS = new Set([
  "area", "base", "br", "col", "embed", "hr", "img", "input",
  "link", "meta", "param", "source", "track", "wbr",
]);

/**
 * 可省略闭合的标签，以及「被谁关闭」。
 *
 * HTML 规范允许 `<p>` / `<li>` / `<td>` 不写结束标签，由下一个块级元素隐式关闭；
 * 这不算缺标签，否则 `<div><p>顺带一句</div>` 这种完全合法的写法会被误报。
 * 反过来，`div` / `section` / `table` 没有这种豁免——它们必须显式闭合，
 * 所以「少一个 `</div>`」永远能被抓到（这正是本模块存在的理由）。
 */
const BLOCK = [
  "address", "article", "aside", "blockquote", "details", "dialog", "div", "dl", "fieldset",
  "figcaption", "figure", "footer", "form", "h1", "h2", "h3", "h4", "h5", "h6", "header",
  "hgroup", "hr", "li", "main", "menu", "nav", "ol", "p", "pre", "section", "table", "ul",
];
const IMPLICIT_CLOSE = {
  p: new Set([...BLOCK, "body", "html", "td", "th", "option"]),
  li: new Set([...BLOCK, "ul", "ol"]),
  dt: new Set(["dt", "dd", "dl"]),
  dd: new Set(["dt", "dd", "dl"]),
  rt: new Set(["rt", "rp", "ruby"]),
  rp: new Set(["rt", "rp", "ruby"]),
  option: new Set(["option", "optgroup", "select", "datalist"]),
  optgroup: new Set(["optgroup", "select"]),
  thead: new Set(["tbody", "tfoot", "table"]),
  tbody: new Set(["tbody", "tfoot", "table"]),
  tfoot: new Set(["tbody", "table"]),
  tr: new Set(["tr", "thead", "tbody", "tfoot", "table"]),
  td: new Set(["td", "th", "tr", "thead", "tbody", "tfoot", "table"]),
  th: new Set(["td", "th", "tr", "thead", "tbody", "tfoot", "table"]),
};

/** 该层是否被外层关闭标签「合法地顺带关掉」 */
function closesImplicitly(openName, closingName) {
  return Boolean(IMPLICIT_CLOSE[openName]?.has(closingName));
}

const RAW_TEXT = /<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>/gi;
const COMMENT = /<!--[\s\S]*?-->/g;

/**
 * 把无法参与配对的片段清成等长空白（保留换行），这样行号不会偏移。
 * @param {string} html
 * @returns {string}
 */
export function blankOutNoise(html) {
  const blank = (m) => m.replace(/[^\n]/g, " ");
  return html.replace(COMMENT, blank).replace(RAW_TEXT, blank);
}

/**
 * 扫描标签配对。
 * @param {string} html
 * @returns {{ problems: Array<{ line: number, message: string }>, tags: number }}
 */
export function checkTagBalance(html) {
  const text = blankOutNoise(html);
  const lineAt = makeLineIndex(text);
  const problems = [];
  const stack = [];
  const re = /<(\/?)([a-zA-Z][a-zA-Z0-9-]*)\b([^>]*?)(\/?)>/g;
  let tags = 0;
  let match;

  while ((match = re.exec(text)) !== null) {
    const [, closing, rawName, attrs, selfClose] = match;
    const name = rawName.toLowerCase();
    if (name === "doctype" || name.startsWith("!")) continue;
    if (VOID_TAGS.has(name) || selfClose === "/") continue;
    tags += 1;
    const line = lineAt(match.index);

    if (!closing) {
      stack.push({ name, line });
      continue;
    }

    // 闭合：先看栈顶是否同名；不同名时允许「可省略闭合」的中间层
    if (stack.length && stack[stack.length - 1].name === name) {
      stack.pop();
      continue;
    }
    let depth = stack.length - 1;
    while (depth >= 0 && stack[depth].name !== name) depth -= 1;
    if (depth < 0) {
      problems.push({ line, message: `多余的 </${name}>，没有对应的开标签` });
      continue;
    }
    // 中间这些层应当被隐式关闭；没有豁免权的那几层就是真缺标签
    const orphans = stack.slice(depth + 1);
    const fatal = orphans.filter((t) => !closesImplicitly(t.name, name));
    if (fatal.length) {
      problems.push({
        line,
        message: `</${name}> 之前缺少闭合：${fatal.map((t) => `<${t.name}>`).join("、")}（第 ${fatal.map((t) => t.line).join("、")} 行开）`,
      });
    }
    stack.length = depth;
  }

  for (const left of stack) {
    problems.push({ line: left.line, message: `<${left.name}> 未闭合` });
  }
  return { problems, tags };
}

/**
 * 重复 id：`document.getElementById` 与 `href="#x"` 都只认第一个，重复即歧义。
 * @param {string} html
 * @returns {Array<{ line: number, id: string }>}
 */
export function findDuplicateIds(html) {
  const text = blankOutNoise(html);
  const lineAt = makeLineIndex(text);
  const seen = new Map();
  const dups = [];
  for (const m of text.matchAll(/\bid\s*=\s*"([^"]*)"/g)) {
    const id = m[1];
    if (!id) continue;
    if (seen.has(id)) dups.push({ line: lineAt(m.index), id });
    else seen.set(id, lineAt(m.index));
  }
  return dups;
}

/**
 * 站内锚点：`href="#x"` 必须能在同一份文件里找到 `id="x"`。
 * @param {string} html
 * @returns {Array<{ line: number, anchor: string }>}
 */
export function findDeadAnchors(html) {
  const text = blankOutNoise(html);
  const lineAt = makeLineIndex(text);
  const ids = new Set([...text.matchAll(/\bid\s*=\s*"([^"]*)"/g)].map((m) => m[1]));
  const dead = [];
  for (const m of text.matchAll(/href\s*=\s*"#([^"]*)"/g)) {
    const anchor = m[1];
    if (!anchor || anchor === "top") continue;
    if (!ids.has(anchor)) dead.push({ line: lineAt(m.index), anchor });
  }
  return dead;
}

/**
 * 一次跑完全部检查。
 * @param {string} html
 */
export function checkHtml(html) {
  const { problems, tags } = checkTagBalance(html);
  const duplicates = findDuplicateIds(html);
  const deadAnchors = findDeadAnchors(html);
  const ids = (html.match(/\bid\s*=\s*"/g) || []).length;
  return { problems, duplicates, deadAnchors, stats: { tags, ids } };
}

/** 预计算换行位置，把字符下标换成 1 起始行号 */
function makeLineIndex(text) {
  const breaks = [];
  for (let i = 0; i < text.length; i += 1) if (text[i] === "\n") breaks.push(i);
  return (index) => {
    let lo = 0;
    let hi = breaks.length - 1;
    let found = -1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (breaks[mid] < index) { found = mid; lo = mid + 1; } else hi = mid - 1;
    }
    return found + 2;
  };
}
