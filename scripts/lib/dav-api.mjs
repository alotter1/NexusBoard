/**
 * dav-api — 本地服务上的 WebDAV 代理
 *
 * 为什么必须有这一层：浏览器直接请求别人的 WebDAV 服务器，先撞 CORS——
 * 大部分 WebDAV 实现（Nextcloud、群晖、坚果云）不会给任意网页发 CORS 头，
 * 而 PROPFIND / MKCOL 这类非简单方法还要求预检。绕不过去，只能让本机服务代跑。
 *
 *   POST /__nexusboard/dav/probe   PROPFIND Depth: 0，确认目录可访问
 *   POST /__nexusboard/dav/read    GET 取整份 JSON，404 视为「还没有数据」
 *   POST /__nexusboard/dav/write   PUT 写回；父目录不存在时先 MKCOL
 *
 * 三条约束与 db-api 一致：
 *   1. 只认同源请求——否则任何网页都能拿你的账号往你网盘里写东西。
 *   2. 只允许 http / https，不允许 file: 之类被拿去读本机文件。
 *   3. 密码只用于这一次 Basic 认证，不进日志、不回显、不写进错误消息。
 */
const PREFIX = "/__nexusboard/dav/";
const MAX_BODY = 4 * 1024 * 1024;
const MAX_RESPONSE = 8 * 1024 * 1024;
const TIMEOUT = 15000;

function json(res, status, payload) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-NexusBoard": "1",
  });
  res.end(JSON.stringify(payload));
}

function fail(res, title, hint, code) {
  json(res, 200, { ok: false, error: { title, hint, code, known: true } });
}

/** 只允许同源：Origin 必须与 Host 一致 */
function sameOrigin(req) {
  const origin = req.headers.origin;
  if (!origin) return true; // curl 之类不带 Origin
  const host = req.headers.host || "";
  return origin === `http://${host}` || origin === `https://${host}`;
}

function readBody(req, limit) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > limit) {
        // 不能直接 destroy：客户端只会看到「fetch failed」，用户不知道是自己数据太大。
        // 先停下读取、把 413 发出去，响应结束后再断连接。
        req.pause();
        const err = new Error("请求体过大");
        err.code = "EBODY";
        reject(err);
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

/** 目标地址只接受 http(s)，且不许把账号密码塞在 URL 里 */
export function validateTarget(raw) {
  let parsed;
  try {
    parsed = new URL(String(raw || ""));
  } catch {
    return { ok: false, hint: "地址不是合法 URL" };
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return { ok: false, hint: "只支持 http / https 协议的 WebDAV 地址" };
  }
  if (parsed.username || parsed.password) {
    return { ok: false, hint: "账号密码请填在对应输入框，不要写进地址" };
  }
  if (!parsed.pathname || parsed.pathname === "/") {
    return { ok: false, hint: "请给出具体文件路径，例如 https://dav.example.com/remote.php/dav/files/me/nexusboard.json" };
  }
  return { ok: true, url: parsed };
}

function authHeader(username, password) {
  if (!username) return {};
  return { Authorization: `Basic ${Buffer.from(`${username}:${password || ""}`).toString("base64")}` };
}

async function davFetch(target, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT);
  try {
    return await fetch(target, {
      ...options,
      redirect: "follow",
      signal: controller.signal,
      headers: { ...(options.headers || {}), ...authHeader(options.username, options.password) },
    });
  } finally {
    clearTimeout(timer);
  }
}

/** 把 fetch 的网络层错误翻成用户能看懂的一句话
 *  undici 只把 "fetch failed" 抛到外层，真正的原因（ECONNREFUSED / 证书 / DNS）
 *  藏在 err.cause 里，有时还套两层，所以要顺着 cause 链一路找。 */
export function explainDavError(err) {
  const parts = [];
  for (let e = err, i = 0; e && i < 5; e = e.cause, i += 1) {
    parts.push(String(e.message || e), String(e.code || ""));
  }
  const msg = parts.join(" ");
  if (/EBODY|请求体过大/.test(msg)) return "写入内容超过 4 MB 上限";
  if (/ERESP|返回内容过大/.test(msg)) return "对方返回的内容超过 8 MB 上限";
  if (/abort|UND_ERR_ABORTED/i.test(msg)) return `连接超时（${TIMEOUT / 1000} 秒没有响应）`;
  if (/ENOTFOUND|EAI_AGAIN|getaddrinfo/i.test(msg)) return "域名解析失败，检查地址是否写错";
  if (/ECONNREFUSED/i.test(msg)) return "对方拒绝连接，检查端口与协议（http 还是 https）";
  if (/ECONNRESET|UND_ERR_SOCKET/i.test(msg)) return "连接被对方中断，检查服务器是否正常";
  if (/CERT|certificate|self-signed|UNABLE_TO_VERIFY/i.test(msg)) return "HTTPS 证书校验失败；自签证书需要先在系统里信任";
  if (/ENETUNREACH|EHOSTUNREACH/i.test(msg)) return "网络不可达，检查是否需要代理或 VPN";
  return `无法连接 WebDAV：${String(err?.message || err)}`;
}

async function readLimited(response) {
  const text = await response.text();
  if (text.length > MAX_RESPONSE) {
    const err = new Error("返回内容过大，超出 8 MB 上限");
    err.code = "ERESP";
    throw err;
  }
  return text;
}

export async function handleDavApi(req, res, url) {
  if (!url.pathname.startsWith(PREFIX)) return false;
  if (!sameOrigin(req)) {
    json(res, 403, {
      ok: false,
      error: { title: "跨站请求已被拒绝", hint: "只接受本应用页面发起的请求。", code: "ECROSSORIGIN", known: true },
    });
    return true;
  }
  if (req.method !== "POST") {
    json(res, 405, { ok: false, error: { title: "只接受 POST", hint: "该接口不需要在地址栏里打开。", code: "EMETHOD", known: true } });
    return true;
  }

  let payload;
  try {
    payload = JSON.parse(await readBody(req, MAX_BODY));
  } catch (err) {
    if (err?.code === "EBODY") {
      // 413 是真的要让客户端读到的：写完响应再断，用户才知道是「数据太大」而不是「网络炸了」
      json(res, 413, {
        ok: false,
        error: {
          title: "数据太大，本次写入被拒绝",
          hint: `单次写入上限 ${MAX_BODY / 1024 / 1024} MB；请减少历史版本或附件后再试。`,
          code: "EBODY",
          known: true,
        },
      });
      res.on("finish", () => req.destroy());
      return true;
    }
    fail(res, "请求体无法解析", String(err?.message || err), "EJSON");
    return true;
  }

  const checked = validateTarget(payload?.url);
  if (!checked.ok) {
    fail(res, "目标地址不可用", checked.hint, "EURL");
    return true;
  }
  const target = checked.url.toString();
  const auth = { username: payload.username || "", password: payload.password || "" };
  const action = url.pathname.slice(PREFIX.length);

  try {
    if (action === "probe") {
      const res0 = await davFetch(target, { method: "PROPFIND", headers: { Depth: "0", "Content-Type": "application/xml" }, ...auth });
      if (res0.status === 401) {
        fail(res, "认证失败", "用户名或密码不对，或被要求使用应用专用密码。", "EAUTH");
        return true;
      }
      if (res0.ok || res0.status === 207) {
        json(res, 200, { ok: true, status: res0.status, exists: true });
        return true;
      }
      // 404 是「这个文件还没建」——首次同步前必然如此，不能算失败。
      // 真正要确认的是它所在的目录能不能进，所以退一步探父目录。
      if (res0.status === 404) {
        const dir = target.replace(/\?.*$/, "").replace(/\/[^/]*$/, "");
        const resDir = await davFetch(dir, { method: "PROPFIND", headers: { Depth: "0", "Content-Type": "application/xml" }, ...auth });
        if (resDir.status === 401) {
          fail(res, "认证失败", "用户名或密码不对，或被要求使用应用专用密码。", "EAUTH");
          return true;
        }
        if (resDir.ok || resDir.status === 207) {
          json(res, 200, { ok: true, status: 404, exists: false });
          return true;
        }
        fail(res, "目录不存在", `文件与其所在目录都返回 ${resDir.status}，先在网盘里建好这个目录。`, "EPROBE");
        return true;
      }
      fail(res, "目录不可访问", `服务器返回 ${res0.status}`, "EPROBE");
      return true;
    }

    if (action === "read") {
      const res1 = await davFetch(target, { method: "GET", headers: { Accept: "application/json" }, ...auth });
      if (res1.status === 404) {
        json(res, 200, { ok: true, status: 404, data: null });
        return true;
      }
      if (res1.status === 401) {
        fail(res, "认证失败", "用户名或密码不对，或被要求使用应用专用密码。", "EAUTH");
        return true;
      }
      if (!res1.ok) {
        fail(res, "读取失败", `服务器返回 ${res1.status}`, "EREAD");
        return true;
      }
      const text = await readLimited(res1).catch((err) => {
        if (err?.code === "ERESP") return null;
        throw err;
      });
      if (text === null) {
        fail(res, "远端数据太大", `单份快照上限 ${MAX_RESPONSE / 1024 / 1024} MB；请先清理历史版本。`, "ERESP");
        return true;
      }
      let data = null;
      try {
        data = JSON.parse(text);
      } catch {
        fail(res, "内容不是合法 JSON", "该路径上的文件可能不是 NexusBoard 的快照。", "EFORMAT");
        return true;
      }
      json(res, 200, { ok: true, status: res1.status, data });
      return true;
    }

    if (action === "write") {
      if (!payload.data || typeof payload.data !== "object") {
        fail(res, "没有可写入的数据", "请求里缺少 data 字段。", "EDATA");
        return true;
      }
      const body = JSON.stringify(payload.data);
      let res2 = await davFetch(target, {
        method: "PUT",
        headers: { "Content-Type": "application/json; charset=utf-8" },
        body,
        ...auth,
      });
      // 父目录不存在：WebDAV 用 409 表示，先建目录再重试一次。
      // MKCOL 的 URI 不带尾斜杠——多数实现能容忍，但 RFC 4918 的正规形式是不带。
      if (res2.status === 409 || res2.status === 404) {
        const dir = target.replace(/\?.*$/, "").replace(/\/[^/]*$/, "");
        const made = await davFetch(dir, { method: "MKCOL", ...auth });
        if (made.status === 401) {
          fail(res, "认证失败", "没有在该目录下建文件的权限。", "EAUTH");
          return true;
        }
        res2 = await davFetch(target, {
          method: "PUT",
          headers: { "Content-Type": "application/json; charset=utf-8" },
          body,
          ...auth,
        });
      }
      if (res2.status === 401) {
        fail(res, "认证失败", "用户名或密码不对，或被要求使用应用专用密码。", "EAUTH");
        return true;
      }
      if (!res2.ok) {
        fail(res, "写入失败", `服务器返回 ${res2.status}`, "EWRITE");
        return true;
      }
      json(res, 200, { ok: true, status: res2.status, bytes: body.length });
      return true;
    }

    fail(res, "未知操作", `不支持 ${action}，可用的是 probe / read / write。`, "EACTION");
    return true;
  } catch (err) {
    fail(res, "WebDAV 请求失败", explainDavError(err), "ENET");
    return true;
  }
}
