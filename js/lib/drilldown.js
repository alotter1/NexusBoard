/**
 * drilldown — 仪表盘下钻的纯逻辑
 *
 * 两件事：
 *   1. 命中判定：画布是位图，点击坐标要先换算，再按图形语义判断点到了哪一项
 *      （扇形看角度与半径，柱/格看矩形，折线看最近的竖带）。
 *   2. 数据筛选：把「点到了哪一项」翻译成一组任务 + 分组统计 + 概要数字。
 *
 * 这里不碰 DOM，也不读全局状态：坐标换算与数据筛选都能在 node:test 里直接验。
 * 好处是「点扇形第 3 块」这种逻辑不必靠截图或肉眼核对。
 */

export const DAY = 86400000;
export const TAU = Math.PI * 2;

const PRIORITY_LABEL = { low: "低", medium: "中", high: "高", urgent: "紧急" };
const PRIORITY_WEIGHT = { urgent: 4, high: 3, medium: 2, low: 1 };

/** 把任意角折回 [0, 2π) */
export function normalizeAngle(a) {
  const t = a % TAU;
  return t < 0 ? t + TAU : t;
}

/** 位图坐标 ← 浏览器坐标。canvas 被 CSS 缩放显示时必须先换算，否则点哪儿都不对 */
export function toCanvasPoint(rect, bitmap, clientX, clientY) {
  const w = Number(bitmap?.width) || 1;
  const h = Number(bitmap?.height) || 1;
  const rw = Number(rect?.width) || w;
  const rh = Number(rect?.height) || h;
  return {
    x: ((clientX - (Number(rect?.left) || 0)) / rw) * w,
    y: ((clientY - (Number(rect?.top) || 0)) / rh) * h,
  };
}

/** 环形扇区：先看半径落在环带内，再看角度落在扇区里 */
export function hitSector(region, x, y) {
  const dx = x - region.cx;
  const dy = y - region.cy;
  const dist = Math.sqrt(dx * dx + dy * dy);
  const inner = Number.isFinite(region.r0) ? region.r0 : 0;
  const outer = Number.isFinite(region.r1) ? region.r1 : Infinity;
  // 2px 容差：圆环只有 26px 宽，点边上了也应该算中
  if (dist < inner - 2 || dist > outer + 4) return false;
  const span = normalizeAngle(region.a1 - region.a0);
  const delta = normalizeAngle(Math.atan2(dy, dx) - region.a0);
  return delta <= span + 0.004;
}

export function hitRect(region, x, y) {
  const w = Number(region.w) || 0;
  const h = Number(region.h) || 0;
  return x >= region.x && x <= region.x + w && y >= region.y && y <= region.y + h;
}

/**
 * 图例命中带：把「每行 rowHeight」的文字行转成矩形命中区。
 *
 * 行与行之间必须有重叠，否则点在两行之间的缝隙里会判成未命中：
 * canvas 位图 420×260、三行图例（行距 18、行高 17）时，中线 y≈129.34
 * 恰好卡在 [112,129] 与 [130,147] 之间 —— 用户点图例正中间却毫无反应。
 * 上下各 pad 1px 重叠，既不留缝，也不会让相邻两行大范围互相抢。
 *
 * `top` 是第一行文字框原本的上边缘；`row` 允许跳号（数据里没有 columnId 的行不登记）。
 */
export function legendHitRects(items, { x, top, width, rowHeight = 18, pad = 1 } = {}) {
  const list = Array.isArray(items) ? items : [];
  return list.map((it, i) => {
    const row = Number.isFinite(it?.row) ? it.row : i;
    return {
      type: "rect",
      x,
      y: top + row * rowHeight - pad,
      w: width,
      h: rowHeight + pad * 2,
      hit: it?.hit,
      label: it?.label,
      value: it?.value,
    };
  });
}

/**
 * 折线/柱状的「竖带」：点在这一列的横向范围内就算中。
 * 折线没有实体面积，只有点，按点的位置划出一条竖带最接近人的直觉
 * （点在图中间偏左，意思就是「这天的数据」）。
 */
export function hitBand(region, x) {
  const half = Number.isFinite(region.half) ? region.half : 24;
  return Math.abs(x - region.cx) <= half;
}

/** 按登记顺序依次判定，命中即返回；regions 的顺序就是优先级（先登记的先判定） */
export function hitChart(regions, x, y) {
  const list = Array.isArray(regions) ? regions : [];
  for (const region of list) {
    if (!region) continue;
    if (region.type === "sector" && hitSector(region, x, y)) return region;
    if (region.type === "rect" && hitRect(region, x, y)) return region;
    if (region.type === "band" && hitBand(region, x)) return region;
    if (region.type === "point") {
      const d = Math.hypot(x - region.cx, y - region.cy);
      if (d <= (Number(region.r) || 16)) return region;
    }
  }
  return null;
}

function fmtDay(ts) {
  const d = new Date(ts);
  return `${d.getMonth() + 1}/${d.getDate()}`;
}

function dayStart(ts) {
  const d = new Date(ts);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

function isOverdue(t, now) {
  if (!t || t.completedAt) return false;
  if (typeof t.due !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(t.due)) return false;
  return t.due < new Date(now).toISOString().slice(0, 10);
}

function durationDays(t) {
  if (!t.completedAt || !t.createdAt) return null;
  return Math.max(0, (t.completedAt - t.createdAt) / DAY);
}

function sortTasks(tasks) {
  return [...tasks].sort((a, b) => {
    const p = (PRIORITY_WEIGHT[b.priority] || 0) - (PRIORITY_WEIGHT[a.priority] || 0);
    if (p) return p;
    const da = a.due || "9999-99-99";
    const db = b.due || "9999-99-99";
    if (da !== db) return da < db ? -1 : 1;
    return (a.createdAt || 0) - (b.createdAt || 0);
  });
}

function breakdownByColumn(tasks, columns) {
  const rows = columns.map((c) => ({
    label: c.name,
    value: tasks.filter((t) => t.columnId === c.id).length,
  }));
  const known = new Set(columns.map((c) => c.id));
  const orphan = tasks.filter((t) => !known.has(t.columnId)).length;
  if (orphan) rows.push({ label: "未分组", value: orphan });
  const total = tasks.length || 1;
  return rows
    .filter((r) => r.value > 0)
    .map((r) => ({ ...r, share: r.value / total }));
}

function summarize(tasks, now) {
  const done = tasks.filter((t) => t.completedAt);
  const overdue = tasks.filter((t) => isOverdue(t, now));
  const estimate = tasks.reduce((s, t) => s + (Number(t.estimate) || 0), 0);
  return [
    { label: "合计", value: `${tasks.length} 个任务` },
    { label: "已完成", value: `${done.length} 个` },
    { label: "已逾期", value: `${overdue.length} 个` },
    { label: "预估工时", value: `${Math.round(estimate * 10) / 10} h` },
  ];
}

/** 空结果也保留「点的是哪一项」：标题比「没有数据」有用得多 */
function emptyResult(hit, columns, title, subtitle, now) {
  return {
    key: `empty:${hit.chart}:${hit.columnId || hit.priority || hit.key || ""}`,
    title: title || "没有匹配的任务",
    subtitle: subtitle ? `${subtitle} · 当前没有任务落在这一项` : "这一项在当前项目下是空的，换一个区块试试。",
    tasks: [],
    breakdown: breakdownByColumn([], columns),
    meta: summarize([], now),
    empty: true,
  };
}

/**
 * 命中项 → 明细。
 * ctx = { tasks, columns, now }
 * 返回 { key, title, subtitle, tasks, breakdown, meta }，tasks 已按优先级/截止日排好序。
 */
export function resolveDrill(hit, ctx = {}) {
  const tasks = Array.isArray(ctx.tasks) ? ctx.tasks : [];
  const columns = Array.isArray(ctx.columns) ? ctx.columns : [];
  const now = Number(ctx.now) || Date.now();
  if (!hit || !hit.chart) return emptyResult({ chart: "unknown" }, columns, "", "", now);

  let picked = [];
  let title = "任务明细";
  let subtitle = "";

  switch (hit.chart) {
    case "stat": {
      if (hit.key === "done") {
        picked = tasks.filter((t) => t.completedAt);
        title = "已完成的任务";
        subtitle = "按完成时间倒序，最上面是最近做完的";
        picked.sort((a, b) => (b.completedAt || 0) - (a.completedAt || 0));
      } else if (hit.key === "active") {
        picked = tasks.filter((t) => !t.completedAt);
        title = "进行中的任务";
        subtitle = "未完成且未归档，按优先级与截止日排序";
      } else if (hit.key === "overdue") {
        picked = tasks.filter((t) => isOverdue(t, now));
        title = "已逾期的任务";
        subtitle = `截止日早于今天（${new Date(now).toISOString().slice(0, 10)}）且未完成`;
      } else {
        picked = tasks.filter(() => true);
        title = "全部任务";
        subtitle = "当前项目的全部未归档任务";
      }
      break;
    }
    case "status": {
      const col = columns.find((c) => c.id === hit.columnId);
      picked = tasks.filter((t) => t.columnId === hit.columnId);
      title = `${col ? col.name : "未分组"} · 任务明细`;
      subtitle = col ? `停留在「${col.name}」这一列的任务` : "找不到对应列，可能是分组被删除了";
      break;
    }
    case "priority": {
      const label = PRIORITY_LABEL[hit.priority] || String(hit.priority || "");
      picked = tasks.filter((t) => (t.priority || "medium") === hit.priority);
      title = `优先级「${label}」的任务`;
      subtitle = "同一优先级内按截止日排序，没有截止日的排在后面";
      break;
    }
    case "assignee": {
      picked = tasks.filter((t) => (t.assignee || "") === (hit.name || ""));
      title = hit.name ? `${hit.name} 的任务` : "未指派的任务";
      subtitle = `共 ${picked.length} 个，按优先级与截止日排序`;
      break;
    }
    case "completion": {
      if (hit.part === "open") {
        picked = tasks.filter((t) => !t.completedAt);
        title = "还没完成的任务";
        subtitle = "完成率里的另一半：这些任务一旦完成，进度环就会往前走";
      } else {
        picked = tasks.filter((t) => t.completedAt);
        title = "已计入完成率的任务";
        subtitle = "已完成、未归档，是进度环里那段彩色弧的来源";
        picked.sort((a, b) => (b.completedAt || 0) - (a.completedAt || 0));
      }
      break;
    }
    case "trend": {
      const start = dayStart(Number(hit.dayStart) || now);
      const end = start + DAY;
      picked = tasks.filter((t) => t.completedAt && t.completedAt >= start && t.completedAt < end);
      title = `${fmtDay(start)} 完成的任务`;
      subtitle = "最近 7 天趋势里这一天的完成量";
      break;
    }
    case "flow": {
      const start = dayStart(Number(hit.dayStart) || now);
      const end = start + DAY;
      const created = hit.series !== "completed";
      picked = tasks.filter((t) => created
        ? t.createdAt >= start && t.createdAt < end
        : t.completedAt && t.completedAt >= start && t.completedAt < end);
      title = `${fmtDay(start)} ${created ? "新建" : "完成"}的任务`;
      subtitle = "近 14 天流动图里这一天的明细";
      break;
    }
    case "heatmap": {
      const col = columns.find((c) => c.id === hit.columnId);
      const label = PRIORITY_LABEL[hit.priority] || String(hit.priority || "");
      picked = tasks.filter((t) => (t.priority || "medium") === hit.priority && t.columnId === hit.columnId);
      title = `${label} 优先级 × ${col ? col.name : "未分组"}`;
      subtitle = "热力矩阵里这一格的任务：既是这个优先级，又停在这个阶段";
      break;
    }
    case "burndown": {
      const end = Number(hit.dayEnd) || now;
      picked = tasks.filter((t) => (t.createdAt || 0) < end && (!t.completedAt || t.completedAt >= end));
      title = `${fmtDay(end - 1)} 仍未完成的任务`;
      subtitle = "燃尽图在这一天的剩余量，按当时的状态算";
      break;
    }
    case "cycle": {
      picked = tasks.filter((t) => {
        const d = durationDays(t);
        if (d === null) return false;
        if (hit.bucket === "same") return d < 1;
        if (hit.bucket === "1-2") return d >= 1 && d < 3;
        if (hit.bucket === "3-5") return d >= 3 && d < 6;
        return d >= 6;
      });
      const names = { same: "当天完成", "1-2": "1–2 天完成", "3-5": "3–5 天完成", gt5: "超过 5 天完成" };
      title = names[hit.bucket] || "任务周期明细";
      subtitle = "周期按「创建到完成的自然日跨度」计算";
      break;
    }
    default:
      return emptyResult(hit, columns, "", "", now);
  }

  const key = [hit.chart, hit.key || "", hit.columnId || "", hit.priority || "", hit.name || "",
    hit.part || "", hit.series || "", hit.bucket || "", hit.dayStart || "", hit.dayEnd || ""].join("|");
  if (!picked.length) return emptyResult(hit, columns, title, subtitle, now);

  return {
    key,
    title,
    subtitle,
    tasks: sortTasks(picked),
    breakdown: breakdownByColumn(picked, columns),
    meta: summarize(picked, now),
    empty: false,
  };
}
