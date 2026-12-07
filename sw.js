/* ============================================================
 * NexusBoard · Service Worker（PWA 外壳）
 *
 * 策略只有一条：网络优先，失败才回缓存。
 *
 * 为什么不缓存优先：`serve.mjs` 对所有文件发 `Cache-Control: no-store`，
 * 就是为了避免「改了代码刷新却看不到变化」。如果这里改成缓存优先，
 * 那个坑会以更难查的形式回来（连清缓存都要先想到「是 SW 干的」）。
 * 所以在线时永远走网络，缓存只承担两件事：离线可用、弱网时兜底。
 *
 * 数据库接口（/__nexusboard/）一律不拦：它是实时读写，缓存它等于读假数据。
 * ============================================================ */

const CACHE = "nexusboard-v1";
/** 上限只是防止 `?v=` 反复升版本把缓存撑大，不是性能参数 */
const MAX_ENTRIES = 160;

/** 首次安装只预置外壳，其余资源第一次用到时再存 */
const SHELL = ["./", "./index.html", "./manifest.webmanifest", "./icons/icon-192.png"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(SHELL))
      .catch(() => undefined) // 预置失败不该挡住安装，离线能力少一点而已
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/__nexusboard/")) return;

  event.respondWith(networkFirst(request));
});

/**
 * 网络优先：拿到就顺手更新缓存；网络挂了才读缓存。
 * 导航请求额外允许忽略查询串匹配，这样离线时 `index.html?x=1` 也能命中外壳。
 */
async function networkFirst(request) {
  const isNavigation = request.mode === "navigate";
  try {
    const response = await fetch(request);
    if (response && response.ok && response.type === "basic") {
      const copy = response.clone();
      // 不阻塞响应：写缓存失败不影响这次请求
      caches.open(CACHE).then((cache) => cache.put(request, copy)).then(() => trim()).catch(() => undefined);
    }
    return response;
  } catch (err) {
    const cached = await caches.match(request, isNavigation ? { ignoreSearch: true } : undefined);
    if (cached) return cached;
    if (isNavigation) {
      const shell = await caches.match("./index.html", { ignoreSearch: true });
      if (shell) return shell;
    }
    return new Response("离线，且这份资源还没有被缓存过。", {
      status: 503,
      statusText: "Offline",
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }
}

/** 超上限时按插入顺序丢最旧的（Cache API 的 keys() 就是插入顺序） */
async function trim() {
  const cache = await caches.open(CACHE);
  const keys = await cache.keys();
  if (keys.length <= MAX_ENTRIES) return;
  await Promise.all(keys.slice(0, keys.length - MAX_ENTRIES).map((key) => cache.delete(key)));
}
