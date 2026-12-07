/** NexusBoard 应用入口：加载界面控制器，并在启动时给出「真实」的一份状态摘要。 */
// 界面逻辑仍在 historic controller（js/app.js）里，这里负责把它加载进来。
// 改 app.js 后要同步提升查询串，否则旧缓存会静默盖住改动。
if (typeof document !== "undefined") {
  import("../js/app.js?v=20261208b");
}

import { state, hydrate } from "./core/state.js";
import { readSnapshot, STORAGE_KEY } from "./core/storage.js";
import { createEventBus } from "./core/events.js";
import { parseHash, normalizeHash } from "./core/router.js";
import { validate, validateTask, validateField } from "./core/validator.js";

export const eventBus = createEventBus();

/**
 * 启动引导。
 *
 * 做三件真实的事：读一次本地快照并灌入镜像、解析并纠正 hash、发 app:ready。
 * 不写 localStorage（唯一写权在 js/app.js），也不打印「启动完成」这种无法验证的话
 * ——日志只说读到什么，读不到就说首次运行。
 * @returns {{ state: object, summary: object, route: object, validate: Function, validateTask: Function, validateField: Function }}
 */
export function bootstrap() {
  const read = readSnapshot();
  const summary = hydrate(read.ok ? read.data : null);
  const route = parseHash(location.hash);

  /* 非法 hash：app.js 的 switchView 会把 #xyz 兜底渲染成看板，但地址栏仍是错的，
     刷新一次再错一次，分享出去的链接也是错的。这里只改地址栏，不派发事件——
     用 replaceState 而不是 location.hash =，避免和 app.js 的 hashchange 监听抢一次切换。 */
  if (!route.known) {
    try {
      history.replaceState(null, "", normalizeHash(location.hash).hash);
    } catch {
      location.hash = normalizeHash(location.hash).hash;   // file:// 下 replaceState 可能被拒
    }
  }

  eventBus.emit("app:ready", { state, summary, route });

  if (read.ok && summary.loaded) {
    console.info(
      `[NexusBoard] 已读取本地快照：${summary.projects} 个项目 / ${summary.tasks} 个任务` +
      `（版本 ${summary.version ?? "未知"}，保存于 ${summary.savedAt ?? "未知"}）；当前视图 ${route.view}`
    );
  } else if (read.ok) {
    console.warn(`[NexusBoard] 本地快照存在但读不出项目（${read.reason}），已按空数据处理。`);
  } else if (read.reason === "corrupt") {
    console.warn("[NexusBoard] 本地快照解析失败，已按首次运行处理；原数据仍在浏览器存储里，未被覆盖。");
  } else {
    console.info(`[NexusBoard] 暂无本地快照（${read.reason}），按首次运行载入示例数据。`);
  }

  return { state, summary, route, validate, validateTask, validateField };
}

if (typeof document !== "undefined") {
  document.addEventListener("DOMContentLoaded", bootstrap);
}

/* PWA 外壳：装成应用、断网可用。注册失败不影响应用本身——
   file:// 直接打开、浏览器不支持、或 sw.js 被策略拦掉，都只是少一层离线缓存。 */
if (typeof navigator !== "undefined" && "serviceWorker" in navigator && location.protocol.startsWith("http")) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").catch((err) => {
      console.warn("[NexusBoard] Service Worker 未注册：", err?.message || err);
    });
  });
}
