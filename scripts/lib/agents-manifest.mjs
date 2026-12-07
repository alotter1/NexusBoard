/**
 * agents-manifest — 17 份 AGENTS 的唯一清单
 *
 * 这份清单原来有两份硬编码：`scripts/check.mjs` 里一份验齐全，仓库外的
 * `gen-agents-summary.mjs` 里一份拼汇总。两处都对，但改一处必漂一处——
 * 新增一个目录的 AGENTS，check 过了、汇总里却没有，反过来也一样。
 *
 * 现在只留这一份。check 直接 import；汇总生成器也从这里读，
 * 于是「清单」这个词只有一个含义。
 */
export const AGENTS_ROOT = "AGENTS.md";

export const AGENTS = [
  "AGENTS.md",
  "css/AGENTS（css）.md",
  "js/AGENTS（js）.md",
  "js/lib/AGENTS（js-lib）.md",
  "js/lib/query/AGENTS（js-lib-query）.md",
  "js/lib/import/AGENTS（js-lib-import）.md",
  "docs/AGENTS（docs）.md",
  "src/AGENTS（src）.md",
  "src/core/AGENTS（src-core）.md",
  "src/features/AGENTS（src-features）.md",
  "src/components/AGENTS（src-components）.md",
  "src/data/AGENTS（src-data）.md",
  "src/utils/AGENTS（src-utils）.md",
  "src/tests/AGENTS（src-tests）.md",
  "src/generated/AGENTS（src-generated）.md",
  "scripts/AGENTS（scripts）.md",
  ".codebuddy/AGENTS（codebuddy）.md",
];

/**
 * 目录 → 该目录下 AGENTS 的文件名。
 * 规则：把目录路径的 `/` 换成 `-`，去掉开头的点。于是
 *   js/lib      → AGENTS（js-lib）.md
 *   .codebuddy  → AGENTS（codebuddy）.md
 *   src         → AGENTS（src）.md
 * 根目录没有 token，固定叫 AGENTS.md。
 */
export function expectedAgentsName(dirRel) {
  const token = dirRel
    .replace(/^\.\//, "")
    .split("/")
    .filter(Boolean)
    .join("-")
    .replace(/^\./, "");
  return `AGENTS（${token}）.md`;
}
