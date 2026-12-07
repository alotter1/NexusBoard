/**
 * 甘特依赖线路由（纯逻辑，不碰 DOM）
 *
 * 旧实现把每条依赖画成一条三次贝塞尔：控制点 mid = max(18, gap/2)，
 * 任务日期一密集，所有控制点都挤在柱子边缘 18px 内原地打转，
 * 多条边又共用同一条走廊，于是「挤到一块」。
 *
 * 这里改成带圆角的正交折线，并给同一出点的多条边分配不同的垂直通道：
 * - 正常前向（目标条在前置条右侧留得出空间）：出线 → 垂直通道 → 进线；
 * - 逆序 / 紧贴（目标条在左侧或过近）：绕到目标行上方再向右进入，
 *   保证箭头始终朝右，且不会横穿目标条。
 *
 * 所有坐标都做数值清洗，绝不把 NaN / Infinity 拼进 SVG path。
 */

export const ROUTE = Object.freeze({
  STUB: 14,      // 出线水平段长度
  LANE_GAP: 14,  // 相邻垂直通道的间距（10px 时同出点的 U 形绕行仍显拥挤）
  RADIUS: 6,     // 折角圆角半径
  BYPASS: 15,    // 逆序时绕到目标行上方的距离
  ENTER: 10,     // 逆序时进入目标条前的回拉段
  MIN_GAP: 12,   // 判定「前向留得出空间」的最小水平余量
});

/** 安全取数：非有限值一律回落，避免脏数据污染 SVG */
function num(v, fallback = 0) {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

/** 去掉过长的小数，同时保证输出仍是合法数字文本 */
function fmt(v) {
  return String(Math.round(num(v) * 100) / 100);
}

function dist(a, b) {
  return Math.hypot(num(a?.x) - num(b?.x), num(a?.y) - num(b?.y));
}

/** 从 from 朝 to 走 d 距离后的点 */
function toward(from, to, d) {
  const len = dist(from, to) || 1;
  const k = Math.min(1, Math.max(0, num(d) / len));
  return {
    x: num(from?.x) + (num(to?.x) - num(from?.x)) * k,
    y: num(from?.y) + (num(to?.y) - num(from?.y)) * k,
  };
}

/** 去掉相邻重合点与脏点；非有限坐标整点丢弃，不能回落成 0 变成合法点 */
function compact(points) {
  const out = [];
  const list = Array.isArray(points) ? points : [];
  for (const p of list) {
    const x = Number(p?.x);
    const y = Number(p?.y);
    if (!Number.isFinite(x) || !Number.isFinite(y)) continue;
    const last = out[out.length - 1];
    if (last && Math.abs(last.x - x) < 0.01 && Math.abs(last.y - y) < 0.01) continue;
    out.push({ x, y });
  }
  return out;
}

/**
 * 把折点序列转成带圆角的 SVG path。
 * 每个中间折点用二次贝塞尔切角，半径取 min(radius, 两邻段半长)。
 */
export function roundedPath(points, radius = ROUTE.RADIUS) {
  const p = compact(points);
  if (p.length < 2) return "";
  const r = Math.max(0, num(radius));
  let d = `M${fmt(p[0].x)} ${fmt(p[0].y)}`;
  for (let i = 1; i < p.length - 1; i += 1) {
    const prev = p[i - 1];
    const cur = p[i];
    const next = p[i + 1];
    const l1 = dist(prev, cur);
    const l2 = dist(cur, next);
    if (l1 < 0.01 || l2 < 0.01 || r < 0.01) {
      d += ` L${fmt(cur.x)} ${fmt(cur.y)}`;
      continue;
    }
    const rr = Math.min(r, l1 / 2, l2 / 2);
    const a = toward(cur, prev, rr);
    const b = toward(cur, next, rr);
    d += ` L${fmt(a.x)} ${fmt(a.y)} Q${fmt(cur.x)} ${fmt(cur.y)} ${fmt(b.x)} ${fmt(b.y)}`;
  }
  const last = p[p.length - 1];
  d += ` L${fmt(last.x)} ${fmt(last.y)}`;
  return d;
}

/**
 * 生成一条依赖折线。
 * @param {{x:number,y:number}} from 前置条右端中点
 * @param {{x:number,y:number}} to   目标条左端中点
 * @param {number} lane 同一出点的第几条边（决定垂直通道错开多少）
 * @returns {{d:string, laneX:number, forward:boolean, points:Array}}
 */
export function routeDependency(from, to, lane = 0, opt = {}) {
  const stub = num(opt.stub, ROUTE.STUB);
  const laneGap = num(opt.laneGap, ROUTE.LANE_GAP);
  const radius = num(opt.radius, ROUTE.RADIUS);
  const bypass = num(opt.bypass, ROUTE.BYPASS);
  const enter = num(opt.enter, ROUTE.ENTER);
  const minGap = num(opt.minGap, ROUTE.MIN_GAP);

  const sx = num(from?.x);
  const sy = num(from?.y);
  const ex = num(to?.x);
  const ey = num(to?.y);
  const laneNum = Math.max(0, Math.floor(num(lane)));

  const laneX = sx + stub + laneNum * laneGap;
  const forward = ex - laneX >= minGap;

  let raw;
  if (forward) {
    raw = [
      { x: sx, y: sy },
      { x: laneX, y: sy },
      { x: laneX, y: ey },
      { x: ex, y: ey },
    ];
  } else {
    // 绕到目标行上方，再回拉到目标条左侧，最后向右进入
    const topY = ey - bypass;
    const backX = ex - enter;
    raw = [
      { x: sx, y: sy },
      { x: laneX, y: sy },
      { x: laneX, y: topY },
      { x: backX, y: topY },
      { x: backX, y: ey },
      { x: ex, y: ey },
    ];
  }

  const points = compact(raw);
  return { d: roundedPath(points, radius), laneX, forward, points };
}

/**
 * 给边分配 lane：同一个出点（前置条右端）的多条出边依次错开，
 * 垂直通道不再重叠；不同出点本来就落在不同 x，互不干扰。
 * 返回新数组，不改原对象。
 */
export function assignLanes(edges) {
  const used = new Map();
  return (Array.isArray(edges) ? edges : []).map((e) => {
    const key = `${fmt(e?.from?.x)}|${fmt(e?.from?.y)}`;
    const lane = used.get(key) || 0;
    used.set(key, lane + 1);
    return { ...(e || {}), lane };
  });
}
