/**
 * diff-snapshot — 两份快照的只读差异预览（纯函数）
 *
 * 「载入远端覆盖本地」是项目既定策略，不做自动合并。本模块只回答
 * 「覆盖会丢什么、多什么、改什么」，不修改任何传入对象。
 */

const TRACKED = ["projects", "columns", "tasks", "savedViews"];

function indexById(list) {
  const map = new Map();
  if (!Array.isArray(list)) return map;
  for (const item of list) {
    if (!item || item.id === undefined) continue;
    map.set(String(item.id), item);
  }
  return map;
}

function entry(kind, group, id, before, after) {
  return { kind, group, id, before: before ?? null, after: after ?? null };
}

function stable(value) {
  if (value === null || value === undefined) return "";
  if (Array.isArray(value)) return `[${value.map(stable).join(",")}]`;
  if (typeof value === "object") {
    return `{${Object.keys(value)
      .sort()
      .map((k) => `${JSON.stringify(k)}:${stable(value[k])}`)
      .join(",")}}`;
  }
  return JSON.stringify(value);
}

/**
 * 比较本地与远端快照。差异项形如 { kind, group, id, before, after }，
 * kind 取 added / removed / modified。
 */
export function diffSnapshots(local = {}, remote = {}) {
  const result = { added: [], removed: [], modified: [] };
  for (const group of TRACKED) {
    const left = indexById(local[group]);
    const right = indexById(remote[group]);
    for (const [id, item] of right) {
      if (!left.has(id)) result.added.push(entry("added", group, id, null, item));
      else if (stable(left.get(id)) !== stable(item)) {
        result.modified.push(entry("modified", group, id, left.get(id), item));
      }
    }
    for (const [id, item] of left) {
      if (!right.has(id)) result.removed.push(entry("removed", group, id, item, null));
    }
  }
  return result;
}

/** 统计差异数量。 */
export function countDiff(diff) {
  return {
    added: diff.added.length,
    removed: diff.removed.length,
    modified: diff.modified.length,
    total: diff.added.length + diff.removed.length + diff.modified.length,
  };
}

/** 生成中文一句话摘要。 */
export function summarizeDiff(diff) {
  const c = countDiff(diff);
  if (!c.total) return "两份快照一致，载入不会改变现有内容";
  return `载入远端将新增 ${c.added} 项、删除 ${c.removed} 项、修改 ${c.modified} 项`;
}

/** 生成用户可读的逐条预览；limit 控制最多返回多少行。 */
export function previewDiff(diff, limit = 12) {
  const label = { projects: "项目", columns: "列", tasks: "任务", savedViews: "视图" };
  const rows = [];
  for (const item of diff.added) rows.push(`新增${label[item.group]}：${titleOf(item.after)}`);
  for (const item of diff.removed) rows.push(`删除${label[item.group]}：${titleOf(item.before)}`);
  for (const item of diff.modified) rows.push(`修改${label[item.group]}：${titleOf(item.after)}`);
  return rows.slice(0, Math.max(0, limit));
}

/** 判断远端是否会对本地造成破坏（删除或修改）。 */
export function isDestructive(diff) {
  return diff.removed.length > 0 || diff.modified.length > 0;
}

function titleOf(item) {
  if (!item) return "(无)";
  return item.title || item.name || item.id || "(未命名)";
}
