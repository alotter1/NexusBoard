/**
 * 数据表「自动排序 / 上下翻页」纯逻辑。
 * 不碰 DOM：任务列表、MySQL 查询结果与 node --test 共用同一套比较规则，
 * 避免「界面排一套、测试排另一套」。
 */

const NUM_RE = /^-?\d+(?:\.\d+)?$/;
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}(?:[ T]\d{2}:\d{2}(?::\d{2})?)?/;
const BOOL_LIKE = { true: 1, false: 0, yes: 1, no: 0, 是: 1, 否: 0, 已完成: 1, 未完成: 0, 逾期: 1 };
const PRIORITY_RANK = {
  p0: 0, 紧急: 0, 最高: 0, urgent: 0,
  p1: 1, 高: 1, high: 1,
  p2: 2, 中: 2, medium: 2, 普通: 2,
  p3: 3, 低: 3, low: 3,
};

/** SQL 常见的英文列名翻成人话；已经是中文或认不出的列名原样显示 */
const COLUMN_LABELS = {
  code: "序号", id: "序号", seq: "序号", no: "序号", idx: "序号",
  title: "任务", task: "任务", name: "名称",
  stage: "阶段", status: "状态", column: "状态", column_name: "状态",
  priority: "优先级", assignee: "负责人", owner: "负责人", member: "成员",
  due_date: "截止", due: "截止", deadline: "截止",
  is_overdue: "逾期", overdue: "逾期", days_late: "逾期天数",
  completed_at: "已完成", completed: "已完成", is_done: "已完成", done: "已完成", finish_at: "已完成",
  estimate: "工时", hours: "工时", tasks: "任务数", count: "数量", total: "合计",
  created_at: "创建时间", updated_at: "更新时间", archived: "已归档",
  project: "项目", project_name: "项目", tag: "标签", note: "备注",
};

export function friendlyColumn(name) {
  const raw = String(name ?? "");
  const key = raw.trim().toLowerCase().replace(/[^a-z0-9_\u4e00-\u9fa5]/g, "");
  return COLUMN_LABELS[key] || raw;
}

function isEmpty(v) {
  return v === null || v === undefined || v === "";
}

function localeCompare(a, b) {
  try {
    return a.localeCompare(b, "zh-Hans-CN", { numeric: true, sensitivity: "base" });
  } catch {
    return a < b ? -1 : a > b ? 1 : 0;
  }
}

/**
 * 比较两个单元格，返回 -1 / 0 / 1。
 * 空值恒排最后（贴近 MySQL 的 ORDER BY），数字按数值、优先级按 P0→P3、
 * 日期按 ISO 字典序、其余按中文拼音且数字感知（「任务2」不会排在「任务10」后面）。
 */
export function compareCell(a, b) {
  if (isEmpty(a) && isEmpty(b)) return 0;
  if (isEmpty(a)) return 1;
  if (isEmpty(b)) return -1;
  if (typeof a === "number" && typeof b === "number") {
    return a < b ? -1 : a > b ? 1 : 0;
  }
  const sa = String(a).trim();
  const sb = String(b).trim();
  if (NUM_RE.test(sa) && NUM_RE.test(sb)) {
    const d = Number(sa) - Number(sb);
    return d < 0 ? -1 : d > 0 ? 1 : 0;
  }
  const la = sa.toLowerCase();
  const lb = sb.toLowerCase();
  if (BOOL_LIKE[la] !== undefined && BOOL_LIKE[lb] !== undefined) {
    return BOOL_LIKE[la] - BOOL_LIKE[lb];
  }
  if (PRIORITY_RANK[la] !== undefined && PRIORITY_RANK[lb] !== undefined) {
    return PRIORITY_RANK[la] - PRIORITY_RANK[lb];
  }
  if (ISO_DATE_RE.test(sa) && ISO_DATE_RE.test(sb)) {
    return sa < sb ? -1 : sa > sb ? 1 : 0;
  }
  return localeCompare(sa, sb);
}

/**
 * 稳定排序：同值保持原有相对次序，不会每次重排都跳位。
 * @param {Array} rows 行数组（元素可以是数组，也可以是对象）
 * @param {object} opt key=列索引；get=自定义取值；dir=asc|desc；tie=同值时的附加次序；
 *                     compare=自定义比较器（任务列表沿用原来的字典序，避免改动既有契约）
 */
export function sortRows(rows, { key = null, dir = "asc", get = null, tie = null, compare = compareCell } = {}) {
  const list = Array.isArray(rows) ? rows : [];
  const dirNum = dir === "desc" ? -1 : 1;
  const valueOf = typeof get === "function" ? get : (row) => (key === null || key < 0 ? row : row[key]);
  const cmp = typeof compare === "function" ? compare : compareCell;
  return list
    .map((row, index) => ({ row, index }))
    .sort((x, y) => {
      const va = valueOf(x.row);
      const vb = valueOf(y.row);
      // 空值恒排最后，不受升 / 降序翻转影响
      const na = isEmpty(va);
      const nb = isEmpty(vb);
      if (na !== nb) return na ? 1 : -1;
      if (!na && !nb) {
        const c = cmp(va, vb);
        if (c !== 0) return c * dirNum;
      }
      if (typeof tie === "function") {
        const t = tie(x.row, y.row);
        if (t) return t;
      }
      return x.index - y.index;
    })
    .map((x) => x.row);
}

/** 上下翻页：页码会被夹在 [1, totalPages]，越界不报错也不给空页 */
export function paginate(rows, { page = 1, pageSize = 12 } = {}) {
  const list = Array.isArray(rows) ? rows : [];
  const size = Math.max(1, Math.floor(Number(pageSize) || 12));
  const totalPages = Math.max(1, Math.ceil(list.length / size));
  const current = Math.min(Math.max(1, Math.floor(Number(page) || 1)), totalPages);
  const start = (current - 1) * size;
  return {
    rows: list.slice(start, start + size),
    page: current,
    totalPages,
    total: list.length,
    start,
    pageSize: size,
  };
}
