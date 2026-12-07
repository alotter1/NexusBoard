/**
 * db-wizard — MySQL 接入向导的纯逻辑
 *
 * 「傻瓜式」不是把字段藏起来，而是：能猜的替他填好，填错了告诉他下一步做什么。
 *   1. 贴一条连接串（mysql:// 或 mysql -h ... 命令），自动拆成各字段；
 *   2. 校验只报第一个真正要改的地方，且说明怎么改；
 *   3. 连接失败时把 MySQL 错误码翻译成「你现在该做什么」。
 *
 * 这里不碰 DOM、不连库，全部可以在 node:test 里直接验。
 */
import { isValidIdentifier, DEFAULT_DATABASE } from "./db-sql.js";

export const DEFAULT_DB_CONFIG = {
  host: "127.0.0.1",
  port: 3306,
  user: "root",
  password: "",
  database: DEFAULT_DATABASE,
  tls: false,
};

/** 常见接入场景：点一下就把大部分字段填好 */
export const DB_PRESETS = [
  {
    id: "local",
    label: "本机 MySQL",
    hint: "装完 MySQL 后默认就是这个地址；密码是你安装时设的那个",
    config: { host: "127.0.0.1", port: 3306, user: "root" },
  },
  {
    id: "docker",
    label: "Docker 容器",
    hint: "容器要把 3306 映射到本机，否则宿主机连不上",
    config: { host: "127.0.0.1", port: 3306, user: "root" },
  },
  {
    id: "remote",
    label: "远程 / 云数据库",
    hint: "填服务商给的内网或公网地址，先在控制台把本机 IP 加进白名单",
    config: { host: "", port: 3306, user: "" },
  },
];

export function sanitizeDbConfig(raw) {
  const src = raw && typeof raw === "object" ? raw : {};
  const host = String(src.host ?? "").trim().replace(/^mysql:\/\//i, "").replace(/\/+$/, "");
  const port = Number(src.port);
  return {
    host: host.slice(0, 255),
    port: Number.isFinite(port) && port > 0 ? Math.min(65535, Math.round(port)) : 3306,
    user: String(src.user ?? "").trim().slice(0, 32),
    password: String(src.password ?? "").slice(0, 128),
    database: String(src.database ?? "").trim().slice(0, 64) || DEFAULT_DATABASE,
    tls: src.tls === true || src.tls === "true" || src.tls === 1 || src.tls === "on",
  };
}

/** 返回 [{field, message}]，空数组表示可以连 */
export function validateDbConfig(raw) {
  const cfg = sanitizeDbConfig(raw);
  const issues = [];
  if (!cfg.host) issues.push({ field: "host", message: "填 MySQL 的地址，本机就是 127.0.0.1" });
  else if (/\s/.test(cfg.host)) issues.push({ field: "host", message: "地址里不要带空格" });
  else if (/^https?:\/\//i.test(cfg.host)) issues.push({ field: "host", message: "去掉 http://，这里只要主机名或 IP" });
  if (!Number.isInteger(cfg.port) || cfg.port < 1 || cfg.port > 65535) {
    issues.push({ field: "port", message: "端口是 1–65535 的整数，MySQL 默认 3306" });
  }
  if (!cfg.user) issues.push({ field: "user", message: "填登录用户名，通常是 root" });
  if (!isValidIdentifier(cfg.database)) {
    issues.push({ field: "database", message: "库名只能是字母、数字、下划线，且不能以数字开头（例如 nexusboard）" });
  }
  return issues;
}

/**
 * 从一段文本里猜连接信息。支持三种常见粘贴：
 *   mysql://root:pass@127.0.0.1:3306/nexusboard
 *   mysql -h 127.0.0.1 -P 3306 -u root -pSecret
 *   host=127.0.0.1;user=root;password=pass;database=nexusboard
 * 猜不出来返回 null，界面就保持原样，不报错。
 */
export function parseConnectionText(text) {
  const raw = String(text ?? "").trim();
  if (!raw) return null;
  const urlText = raw.replace(/^jdbc:/i, "");
  if (/^mysql:\/\//i.test(urlText)) {
    try {
      const u = new URL(urlText);
      const config = {
        host: u.hostname || "",
        port: u.port ? Number(u.port) : 3306,
        user: decodeURIComponent(u.username || ""),
        password: decodeURIComponent(u.password || ""),
      };
      const db = u.pathname.replace(/^\//, "");
      if (db) config.database = db;
      if (u.searchParams.get("tls") === "true" || u.searchParams.get("ssl") === "true") config.tls = true;
      return looksUseful(config) ? { config, source: "uri" } : null;
    } catch {
      return null;
    }
  }
  if (/^mysql(\.exe)?\s+-/i.test(raw)) {
    const config = parseCliArgs(raw);
    return looksUseful(config) ? { config, source: "cli" } : null;
  }
  if (/(^|[;\s])host\s*=/i.test(raw) && /user\s*=/i.test(raw)) {
    const config = {};
    for (const part of raw.split(/[;\n]/)) {
      const m = /^\s*([a-z_]+)\s*=\s*(.*?)\s*$/i.exec(part);
      if (!m) continue;
      const key = m[1].toLowerCase();
      const value = m[2];
      if (key === "host" || key === "hostname" || key === "server") config.host = value;
      else if (key === "port") config.port = Number(value) || 3306;
      else if (key === "user" || key === "username" || key === "uid") config.user = value;
      else if (key === "password" || key === "pwd") config.password = value;
      else if (key === "database" || key === "db") config.database = value;
    }
    return looksUseful(config) ? { config, source: "kv" } : null;
  }
  return null;
}

function looksUseful(config) {
  return Boolean(config && (config.host || config.user));
}

function parseCliArgs(text) {
  const tokens = text.replace(/^mysql(\.exe)?\s+/i, "").split(/\s+/).filter(Boolean);
  const config = { port: 3306 };
  const takeValue = (i) => tokens[i] ?? "";
  for (let i = 0; i < tokens.length; i += 1) {
    const t = tokens[i];
    const eq = /^--([a-z-]+)=(.*)$/i.exec(t);
    if (eq) {
      const [, key, value] = eq;
      if (key === "host") config.host = value;
      else if (key === "port") config.port = Number(value) || 3306;
      else if (key === "user") config.user = value;
      else if (key === "password") config.password = value;
      else if (key === "database") config.database = value;
      continue;
    }
    if (t === "-h" || t === "--host") { config.host = takeValue(i + 1); i += 1; continue; }
    if (t === "-P" || t === "--port") { config.port = Number(takeValue(i + 1)) || 3306; i += 1; continue; }
    if (t === "-u" || t === "--user") { config.user = takeValue(i + 1); i += 1; continue; }
    if (t === "-D" || t === "--database") { config.database = takeValue(i + 1); i += 1; continue; }
    if (t === "-p") continue; // 交互式输密码，这里没有可抄的值
    if (t.startsWith("-p") && t.length > 2) { config.password = t.slice(2); continue; }
    // 末尾那个不带参数的库名，如 mysql -u root nexusboard
    if (!t.startsWith("-") && i === tokens.length - 1 && isValidIdentifier(t)) config.database = t;
  }
  if (!config.host && config.user) config.host = "127.0.0.1";
  return config;
}

/** 展示用：密码永远不出现在界面上 */
export function maskDbConfig(raw) {
  const cfg = sanitizeDbConfig(raw);
  return { ...cfg, password: cfg.password ? "•".repeat(Math.min(cfg.password.length, 8)) : "" };
}

export function connectionLabel(raw) {
  const cfg = sanitizeDbConfig(raw);
  return `${cfg.user || "?"}@${cfg.host || "?"}:${cfg.port}/${cfg.database || "?"}${cfg.tls ? " · TLS" : ""}`;
}

const ERROR_HINTS = {
  1040: {
    title: "连接数已满",
    hint: "MySQL 的 max_connections 被占满了。关掉一些客户端，或在 my.ini 里调大 max_connections 后重启服务。",
  },
  1044: {
    title: "这个账号没有访问该库的权限",
    hint: "换一个库名试试，或者用 root 登录后执行：GRANT ALL ON 库名.* TO '用户'@'%';",
  },
  1045: {
    title: "账号或密码不对",
    hint: "确认用户名（通常是 root）与安装时设的密码。注意 MySQL 里 'root'@'localhost' 和 'root'@'%' 是两个账号，远程连接要用后者。",
  },
  1049: {
    title: "数据库不存在",
    hint: "勾上「顺带创建数据库」再执行，或先用 root 跑一句 CREATE DATABASE。",
  },
  1050: {
    title: "表已存在",
    hint: "本工具用的是 CREATE TABLE IF NOT EXISTS，正常不会报这个。如果出现，说明库里有同名但结构不同的表，先改名再建。",
  },
  1064: {
    title: "SQL 语法错误",
    hint: "常见原因是引号没成对，或表名带中划线没加反引号。可以点「填入示例」拿一条能跑的语句对照。",
  },
  1130: {
    title: "这个账号不允许从本机连接",
    hint: "MySQL 默认只允许 localhost。用 root 执行 CREATE USER '用户'@'%' 并授权，或把 my.ini 里的 bind-address 改成 0.0.0.0。",
  },
  1146: {
    title: "表不存在",
    hint: "先跑一次「一键建库建表」，把 nb_ 开头的表建出来再查询。",
  },
  1698: {
    title: "root 用的是免密套接字登录",
    hint: "Ubuntu 上的 root 常见：改成密码登录 ALTER USER 'root'@'localhost' IDENTIFIED WITH mysql_native_password BY '新密码';",
  },
  2059: {
    title: "认证插件不被支持",
    hint: "MySQL 8 默认 caching_sha2_password，本工具已支持；仍报错时把账号改成 mysql_native_password：ALTER USER '用户'@'%' IDENTIFIED WITH mysql_native_password BY '密码';",
  },
};

const CODE_HINTS = {
  ECONNREFUSED: {
    title: "连不上 MySQL 服务",
    hint: "确认 MySQL 已启动、端口没写错（默认 3306）。Windows 在「服务」里看 MySQL80 是否在运行；Docker 要确认 3306 已映射到本机。",
  },
  ENOTFOUND: {
    title: "主机名解析不了",
    hint: "把地址换成 IP（本机就是 127.0.0.1）试试；远程库检查域名有没有拼错。",
  },
  ETIMEDOUT: {
    title: "连接超时",
    hint: "云数据库要在控制台把本机公网 IP 加进白名单，并确认安全组放行 3306。",
  },
  ECONNRESET: {
    title: "连接被对方断开",
    hint: "可能是 SSL 要求或防火墙中途拦截。确认服务端没有强制 require_secure_transport。",
  },
  ER_ACCESS_DENIED_ERROR: ERROR_HINTS[1045],
  ER_DBACCESS_DENIED_ERROR: ERROR_HINTS[1044],
  ER_BAD_DB_ERROR: ERROR_HINTS[1049],
  ER_NO_SUCH_TABLE: ERROR_HINTS[1146],
  ER_PARSE_ERROR: ERROR_HINTS[1064],
  ER_HOST_NOT_PRIVILEGED: ERROR_HINTS[1130],
  ER_NOT_SUPPORTED_AUTH_MODE: ERROR_HINTS[2059],
};

/** MySQL 错误 → 人话。认不出就原样返回 message，绝不吞掉 */
export function explainDbError(err) {
  const code = String(err?.code || "");
  const errno = Number(err?.errno) || 0;
  const hit = CODE_HINTS[code] || ERROR_HINTS[errno] || null;
  const message = String(err?.message || "").trim();
  if (hit) return { ...hit, code: code || `#${errno}`, raw: message, known: true };
  return {
    title: "执行没有成功",
    hint: message || "没有拿到更具体的信息，可以先用命令行连一次确认库是通的。",
    code: code || (errno ? `#${errno}` : "unknown"),
    raw: message,
    known: false,
  };
}

const READ_ONLY = new Set(["select", "show", "desc", "describe", "explain", "with", "use"]);

export function stripComments(sql) {
  return String(sql ?? "")
    .replace(/\/\*[\s\S]*?\*\//g, " ")
    .replace(/(^|\s)--\s[^\n]*/g, " ")
    .replace(/(^|\s)#[^\n]*/g, " ");
}

/**
 * 查询闸门：默认只放行只读语句，写操作要显式勾选。
 * 顺带拦住「一次贴多条语句」——界面没有事务回滚，多条里失败一条很难说清。
 */
export function guardQuery(sql, { allowWrite = false } = {}) {
  const text = stripComments(sql).trim();
  if (!text) return { ok: false, reason: "语句是空的，先写一句 SELECT 或点上面的示例" };
  const one = text.replace(/;\s*$/, "");
  if (/;/.test(one)) return { ok: false, reason: "一次只能执行一条语句（分号后面还有内容）" };
  const head = (one.match(/^([a-z]+)/i)?.[1] || "").toLowerCase();
  if (!head) return { ok: false, reason: "看不懂这条语句的开头" };
  const readOnly = READ_ONLY.has(head);
  if (!readOnly && !allowWrite) {
    return { ok: false, reason: `「${head.toUpperCase()}」会改动数据，先勾上「允许写操作」再执行` };
  }
  return { ok: true, sql: one, readOnly };
}

/** 给没有 LIMIT 的查询补一个上限，避免一次拉回十万行把界面卡死 */
export function withLimit(sql, limit = 200) {
  const text = String(sql ?? "").trim().replace(/;\s*$/, "");
  const n = Math.max(1, Math.min(1000, Math.round(Number(limit) || 200)));
  if (!/^(select|with)\b/i.test(text)) return text;
  if (/\blimit\s+\d+/i.test(text)) return text;
  return `${text}\nLIMIT ${n}`;
}

export const QUERY_PRESETS = [
  {
    id: "overview",
    label: "任务总览",
    sql: "SELECT code, title, stage, priority, assignee, due_date, is_overdue\nFROM nb_v_task_overview\nORDER BY is_overdue DESC, due_date",
  },
  {
    id: "overdue",
    label: "逾期任务",
    sql: "SELECT code, title, assignee, due_date, DATEDIFF(CURDATE(), due_date) AS days_late\nFROM nb_v_task_overview\nWHERE is_overdue = 1\nORDER BY days_late DESC",
  },
  {
    id: "load",
    label: "成员负载",
    sql: "SELECT assignee, COUNT(*) AS tasks, SUM(estimate) AS hours\nFROM nb_task\nWHERE archived = 0 AND assignee IS NOT NULL AND completed_at IS NULL\nGROUP BY assignee\nORDER BY hours DESC",
  },
  {
    id: "stage",
    label: "阶段分布",
    sql: "SELECT c.name AS stage, COUNT(t.id) AS tasks\nFROM nb_column c LEFT JOIN nb_task t ON t.column_id = c.id AND t.archived = 0\nGROUP BY c.id, c.name\nORDER BY tasks DESC",
  },
  {
    id: "recent",
    label: "最近完成",
    sql: "SELECT code, title, completed_at\nFROM nb_task\nWHERE completed_at IS NOT NULL\nORDER BY completed_at DESC",
  },
  {
    // 列名直接用中文：结果表头就是「序号 / 优先级 / 逾期 / 已完成」这几个可点选的排序元素，
    // 用户不必先认得 code / is_overdue 才知道自己按什么排。
    id: "sortable",
    label: "可排序明细",
    sql: "SELECT `code` AS `序号`, `title` AS `任务`, `priority` AS `优先级`, `assignee` AS `负责人`, `due_date` AS `截止`, `is_overdue` AS `逾期`, `is_done` AS `已完成`\nFROM `nb_v_task_overview`",
  },
];

export const WIZARD_STEPS = [
  { id: "connect", label: "连接数据库" },
  { id: "schema", label: "建库建表" },
  { id: "query", label: "查询与核对" },
];

/** 这一步算不算做完了：接上了 / 建过表了 / 查过一次 */
export function wizardProgress(state = {}) {
  const done = [Boolean(state.connected), Boolean(state.bootstrapped), Boolean(state.queried)];
  const current = done.indexOf(false);
  return {
    done,
    current: current === -1 ? WIZARD_STEPS.length - 1 : current,
    completed: done.filter(Boolean).length,
  };
}
