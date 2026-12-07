/**
 * mysql — 零依赖 MySQL 客户端
 *
 * 为什么自己写：项目红线是「无框架、无构建、无 npm 依赖」，装 mysql2 就破坏这条线。
 * 但「一键建库建表、一键查询」必须在服务端做——浏览器不能开原始 TCP。
 * 所以这里只实现跑通这些操作所必需的那部分协议：
 *
 *   握手 v10 → 认证（mysql_native_password / caching_sha2_password，含 RSA 完整认证）
 *   → COM_QUERY → 结果集/OK/ERR 解析
 *
 * 不做：预处理语句、多结果集、LOCAL INFILE、连接池。
 * TLS 只做传输层加密（tls.connect 包住同一个 socket），服务端仍要做认证，
 * 自签证书默认不校验证书链，可用 tls.ca / tls.rejectUnauthorized 收紧。
 */
import net from "node:net";
import tls from "node:tls";
import crypto from "node:crypto";

/* 能力位：只开最小集合。不开 CLIENT_DEPRECATE_EOF，这样列定义与行结束后会收到经典 EOF，
   解析逻辑只有一条路径；也不开 MULTI_STATEMENTS，SQL 注入面小得多。 */
const CAP = {
  LONG_PASSWORD: 0x00000001,
  LONG_FLAG: 0x00000004,
  CONNECT_WITH_DB: 0x00000008,
  PROTOCOL_41: 0x00000200,
  TRANSACTIONS: 0x00002000,
  SECURE_CONNECTION: 0x00008000,
  SSL: 0x00000800,
  PLUGIN_AUTH: 0x00080000,
};

const CHARSET_UTF8MB4 = 45;
const MAX_PACKET = 0x01000000;

const NUMERIC_TYPES = new Set([0, 1, 2, 3, 4, 5, 8, 9, 13, 246]);

const ERROR_NAMES = {
  1040: "ER_CON_COUNT_ERROR",
  1044: "ER_DBACCESS_DENIED_ERROR",
  1045: "ER_ACCESS_DENIED_ERROR",
  1049: "ER_BAD_DB_ERROR",
  1050: "ER_TABLE_EXISTS_ERROR",
  1064: "ER_PARSE_ERROR",
  1130: "ER_HOST_NOT_PRIVILEGED",
  1146: "ER_NO_SUCH_TABLE",
  1251: "ER_NOT_SUPPORTED_AUTH_MODE",
  1698: "ER_ACCESS_DENIED_NO_PASSWORD_ERROR",
  2059: "ER_NOT_SUPPORTED_AUTH_MODE",
};

/** 顺序读取一个 MySQL 包体 */
class Reader {
  constructor(buf) {
    this.buf = buf;
    this.pos = 0;
  }
  get remaining() {
    return this.buf.length - this.pos;
  }
  u8() {
    return this.buf[this.pos++];
  }
  u16() {
    const v = this.buf.readUInt16LE(this.pos);
    this.pos += 2;
    return v;
  }
  u24() {
    const v = this.buf.readUIntLE(this.pos, 3);
    this.pos += 3;
    return v;
  }
  u32() {
    const v = this.buf.readUInt32LE(this.pos);
    this.pos += 4;
    return v;
  }
  bytes(n) {
    const v = this.buf.subarray(this.pos, this.pos + n);
    this.pos += n;
    return v;
  }
  skip(n) {
    this.pos += n;
  }
  rest() {
    return this.buf.subarray(this.pos);
  }
  nullTerm() {
    const end = this.buf.indexOf(0, this.pos);
    if (end < 0) {
      const s = this.buf.subarray(this.pos).toString("utf8");
      this.pos = this.buf.length;
      return s;
    }
    const s = this.buf.subarray(this.pos, end).toString("utf8");
    this.pos = end + 1;
    return s;
  }
  /** 长度编码整数；0xfb 表示 NULL，返回 null */
  lenencInt() {
    const first = this.u8();
    if (first === undefined) return 0;
    if (first < 0xfb) return first;
    if (first === 0xfb) return null;
    if (first === 0xfc) return this.u16();
    if (first === 0xfd) return this.u24();
    if (first === 0xfe) {
      const v = this.buf.readBigUInt64LE(this.pos);
      this.pos += 8;
      return Number(v);
    }
    return 0;
  }
  lenencStr() {
    const n = this.lenencInt();
    if (n === null) return null;
    return this.bytes(n).toString("utf8");
  }
}

function xor(a, b) {
  const out = Buffer.alloc(a.length);
  for (let i = 0; i < a.length; i += 1) out[i] = a[i] ^ b[i % b.length];
  return out;
}

const sha1 = (buf) => crypto.createHash("sha1").update(buf).digest();
const sha256 = (buf) => crypto.createHash("sha256").update(buf).digest();

/** mysql_native_password：SHA1 两轮再异或 */
export function nativePassword(password, nonce) {
  const pwd = Buffer.from(password, "utf8");
  if (!pwd.length) return Buffer.alloc(0);
  const s1 = sha1(pwd);
  const s2 = sha1(s1);
  return xor(sha1(Buffer.concat([s2, nonce])), s1);
}

/** caching_sha2_password：SHA256 两轮再异或 */
export function cachingSha2Password(password, nonce) {
  const pwd = Buffer.from(password, "utf8");
  if (!pwd.length) return Buffer.alloc(0);
  const s1 = sha256(pwd);
  const s2 = sha256(s1);
  return xor(sha256(Buffer.concat([s2, nonce])), s1);
}

/** 按服务端要求的插件算认证响应；不认识的插件直接报错，而不是发个空的过去 */
export function authResponse(plugin, password, nonce) {
  const name = String(plugin || "mysql_native_password");
  if (name === "mysql_native_password") return nativePassword(password, nonce);
  if (name === "caching_sha2_password" || name === "sha256_password") {
    return cachingSha2Password(password, nonce);
  }
  const err = new Error(`服务端要求的认证插件「${name}」暂不支持，请把账号改成 mysql_native_password 或 caching_sha2_password`);
  err.code = "ER_NOT_SUPPORTED_AUTH_MODE";
  err.errno = 2059;
  throw err;
}

/** 完整认证：用服务端给的 RSA 公钥加密「密码 + \0」与 nonce 的异或值 */
export function encryptPassword(password, nonce, publicKeyPem) {
  const plain = Buffer.concat([Buffer.from(password, "utf8"), Buffer.from([0])]);
  const xored = Buffer.alloc(plain.length);
  for (let i = 0; i < plain.length; i += 1) xored[i] = plain[i] ^ nonce[i % nonce.length];
  return crypto.publicEncrypt(
    { key: publicKeyPem, padding: crypto.constants.RSA_PKCS1_OAEP_PADDING, oaepHash: "sha1" },
    xored
  );
}

function parseError(buf) {
  const r = new Reader(buf);
  r.u8();
  const errno = r.u16();
  let sqlState = "";
  if (buf[r.pos] === 0x23) {
    r.u8();
    sqlState = r.bytes(5).toString("utf8");
  }
  const message = r.rest().toString("utf8");
  const err = new Error(message || `MySQL 错误 #${errno}`);
  err.errno = errno;
  err.code = ERROR_NAMES[errno] || `ER_${errno}`;
  err.sqlState = sqlState;
  err.mysql = true;
  return err;
}

function parseOk(buf) {
  const r = new Reader(buf);
  r.u8();
  const affectedRows = r.lenencInt() ?? 0;
  const insertId = r.lenencInt() ?? 0;
  const status = r.remaining >= 2 ? r.u16() : 0;
  const warnings = r.remaining >= 2 ? r.u16() : 0;
  return { affectedRows, insertId, status, warnings };
}

function parseEof(buf) {
  const r = new Reader(buf);
  r.u8();
  const warnings = r.remaining >= 2 ? r.u16() : 0;
  const status = r.remaining >= 2 ? r.u16() : 0;
  return { affectedRows: 0, insertId: 0, warnings, status };
}

const isEof = (buf) => buf[0] === 0xfe && buf.length < 9;

function parseColumn(buf) {
  const r = new Reader(buf);
  r.lenencStr(); // catalog
  r.lenencStr(); // schema
  r.lenencStr(); // table
  r.lenencStr(); // org_table
  const name = r.lenencStr();
  r.lenencStr(); // org_name
  r.lenencInt(); // 固定长度字段的长度，通常是 0x0c
  const charset = r.u16();
  const length = r.u32();
  const type = r.u8();
  const flags = r.u16();
  const decimals = r.u8();
  return { name, type, charset, length, flags, decimals };
}

function parseRow(buf, columns) {
  const r = new Reader(buf);
  return columns.map((col) => {
    const value = r.lenencStr();
    if (value === null) return null;
    if (col.type === 0xf5) return value; // JSON
    if (NUMERIC_TYPES.has(col.type)) {
      const n = Number(value);
      return Number.isFinite(n) ? n : value;
    }
    return value;
  });
}

function parseHandshake(buf) {
  const r = new Reader(buf);
  const protocol = r.u8();
  if (protocol !== 10) {
    const err = new Error(`不认识的协议版本 ${protocol}，这可能不是 MySQL`);
    err.code = "EPROTOCOL";
    throw err;
  }
  const serverVersion = r.nullTerm();
  const connectionId = r.u32();
  const auth1 = r.bytes(8);
  r.u8(); // filler
  const capLow = r.u16();
  let authData = auth1;
  let plugin = "mysql_native_password";
  let capabilities = capLow;
  if (r.remaining > 0) {
    r.u8(); // charset
    r.u16(); // status
    const capHigh = r.u16();
    capabilities |= capHigh << 16;
    const authLen = r.u8();
    r.skip(10);
    const part2Len = Math.max(13, authLen - 8);
    const part2 = r.bytes(Math.min(part2Len, r.remaining));
    authData = Buffer.concat([auth1, part2]).subarray(0, 20);
    if (capabilities & CAP.PLUGIN_AUTH) plugin = r.nullTerm() || plugin;
  }
  return { serverVersion, connectionId, authData, plugin, capabilities };
}

/**
 * 一个连接。只允许一问一答：MySQL 协议本身是串行的，
 * 并发反而要把包按序分发，没必要。
 */
class Connection {
  constructor(config) {
    this.config = config;
    this.socket = null;
    this.buf = Buffer.alloc(0);
    this.queue = [];
    this.waiting = null;
    this.seq = 0;
    this.closed = false;
    this.serverVersion = "";
    this.serverStatus = 0;
    this.encrypted = false;
    this._listeners = null;
  }

  /** 记录监听器，TLS 升级时先把它们从裸 socket 上摘掉，避免同一份数据被解析两次 */
  _attach() {
    if (this._listeners) this._detach();
    const onData = (chunk) => {
      this.buf = this.buf.length ? Buffer.concat([this.buf, chunk]) : chunk;
      for (;;) {
        if (this.buf.length < 4) break;
        const len = this.buf.readUIntLE(0, 3);
        if (this.buf.length < 4 + len) break;
        const seq = this.buf[3];
        const payload = this.buf.subarray(4, 4 + len);
        this.buf = this.buf.subarray(4 + len);
        this.seq = seq + 1;
        if (this.waiting) {
          const w = this.waiting;
          this.waiting = null;
          w.resolve(payload);
        } else {
          this.queue.push(payload);
        }
      }
    };
    const onError = (err) => this._fail(err);
    const onClose = () => {
      this.closed = true;
      this._fail(Object.assign(new Error("MySQL 连接已关闭"), { code: "ECONNRESET" }));
    };
    const onTimeout = () => {
      const err = new Error("连接 MySQL 超时（可能是防火墙或地址不可达）");
      err.code = "ETIMEDOUT";
      this.socket.destroy(err);
    };
    this.socket.on("data", onData);
    this.socket.on("error", onError);
    this.socket.on("close", onClose);
    this.socket.setTimeout(this.config.connectTimeout, onTimeout);
    this._listeners = { onData, onError, onClose, onTimeout };
  }

  _detach() {
    if (!this._listeners || !this.socket) return;
    const { onData, onError, onClose, onTimeout } = this._listeners;
    this.socket.removeListener("data", onData);
    this.socket.removeListener("error", onError);
    this.socket.removeListener("close", onClose);
    this.socket.setTimeout(0);
    this.socket.removeListener("timeout", onTimeout);
    this._listeners = null;
  }

  /** 把裸 socket 升级为 TLS：握手包必须在明文阶段发，之后所有 MySQL 包都走密文 */
  async upgradeTls(rawSocket, opts) {
    this._detach();
    // 本地 MySQL 默认用自签证书，Node 默认会拒；这里默认只加密不校链，
    // 需要校链时由 tlsOptions 传 ca / rejectUnauthorized / servername 收紧。
    const secure = tls.connect({
      socket: rawSocket,
      rejectUnauthorized: false,
      ...(net.isIP(this.config.host) ? {} : { servername: this.config.host }),
      ...opts,
    });
    this.socket = secure;
    this._attach();
    await new Promise((resolve, reject) => {
      let done = false;
      secure.once("secureConnect", () => { done = true; this.encrypted = true; resolve(); });
      secure.once("error", (err) => { if (!done) reject(err); });
    });
  }

  _fail(err) {
    if (this.waiting) {
      const w = this.waiting;
      this.waiting = null;
      w.reject(err);
    }
    this.queue.length = 0;
  }

  nextPacket() {
    if (this.queue.length) return Promise.resolve(this.queue.shift());
    if (this.closed) {
      return Promise.reject(Object.assign(new Error("MySQL 连接已关闭"), { code: "ECONNRESET" }));
    }
    return new Promise((resolve, reject) => {
      this.waiting = { resolve, reject };
    });
  }

  writePacket(payload) {
    const head = Buffer.alloc(4);
    head.writeUIntLE(payload.length, 0, 3);
    head[3] = this.seq & 0xff;
    this.seq += 1;
    this.socket.write(Buffer.concat([head, payload]));
  }

  /** SSL Request：只含能力位/最大包/字符集 + 23 字节填充，必须走明文 */
  sslRequestPayload() {
    const payload = Buffer.alloc(32);
    payload.writeUInt32LE(
      CAP.LONG_PASSWORD | CAP.PROTOCOL_41 | CAP.SECURE_CONNECTION | CAP.SSL | CAP.PLUGIN_AUTH, 0,
    );
    payload.writeUInt32LE(MAX_PACKET, 4);
    payload[8] = CHARSET_UTF8MB4;
    return payload;
  }

  handshakePayload(plugin, scramble) {
    const db = this.config.database || "";
    let caps = CAP.LONG_PASSWORD | CAP.LONG_FLAG | CAP.PROTOCOL_41 | CAP.TRANSACTIONS
      | CAP.SECURE_CONNECTION | CAP.PLUGIN_AUTH;
    if (this.config.tls) caps |= CAP.SSL;
    if (db) caps |= CAP.CONNECT_WITH_DB;
    const auth = authResponse(plugin, this.config.password || "", scramble);
    const parts = [];
    const fixed = Buffer.alloc(4 + 4 + 1 + 23);
    fixed.writeUInt32LE(caps, 0);
    fixed.writeUInt32LE(MAX_PACKET, 4);
    fixed[8] = CHARSET_UTF8MB4;
    parts.push(fixed);
    parts.push(Buffer.from(`${this.config.user}\0`, "utf8"));
    parts.push(Buffer.from([auth.length]));
    parts.push(auth);
    if (db) parts.push(Buffer.from(`${db}\0`, "utf8"));
    parts.push(Buffer.from(`${plugin}\0`, "utf8"));
    return Buffer.concat(parts);
  }

  async _auth(hs) {
    let plugin = hs.plugin;
    let scramble = hs.authData;
    if (this.config.tls) {
      if (!(hs.capabilities & CAP.SSL)) {
        const err = new Error("服务端未启用 TLS，拒绝以明文发送凭据");
        err.code = "ENOTLS";
        throw err;
      }
      this.writePacket(this.sslRequestPayload());
      await this.upgradeTls(this.socket, this.config.tlsOptions || {});
    }
    this.writePacket(this.handshakePayload(plugin, scramble));

    for (let guard = 0; guard < 8; guard += 1) {
      const pkt = await this.nextPacket();
      const head = pkt[0];
      if (head === 0x00) {
        this.serverStatus = parseOk(pkt).status;
        this.serverVersion = hs.serverVersion;
        return;
      }
      if (head === 0xff) throw parseError(pkt);
      if (head === 0xfe) {
        // 认证插件切换：服务端说「用这个插件重来一次」
        const r = new Reader(pkt.subarray(1));
        plugin = r.nullTerm() || plugin;
        scramble = r.rest().subarray(0, 20);
        this.writePacket(authResponse(plugin, this.config.password || "", scramble));
        continue;
      }
      if (head === 0x01) {
        const flag = pkt[1];
        if (flag === 0x03) continue; // fast auth 成功，下一包是 OK
        if (flag === 0x04) {
          // 完整认证：先要公钥，再用它加密密码
          this.writePacket(Buffer.from([0x02]));
          const keyPacket = await this.nextPacket();
          if (keyPacket[0] === 0xff) throw parseError(keyPacket);
          const pem = keyPacket.subarray(1).toString("utf8");
          this.writePacket(encryptPassword(this.config.password || "", scramble, pem));
          continue;
        }
      }
      throw Object.assign(new Error(`认证阶段收到未知包（0x${head.toString(16)}）`), { code: "EPROTOCOL" });
    }
    throw Object.assign(new Error("认证重试次数过多"), { code: "EPROTOCOL" });
  }

  /** 执行一条语句。返回 { columns, rows, affectedRows, insertId, warnings } */
  async query(sql) {
    if (this.closed) {
      throw Object.assign(new Error("MySQL 连接已关闭"), { code: "ECONNRESET" });
    }
    this.seq = 0;
    const body = Buffer.concat([Buffer.from([0x03]), Buffer.from(String(sql), "utf8")]);
    this.writePacket(body);
    const first = await this.nextPacket();
    if (first[0] === 0xff) throw parseError(first);
    if (first[0] === 0x00) {
      const ok = parseOk(first);
      return { columns: [], rows: [], rowCount: 0, ...ok };
    }
    if (first[0] === 0xfb) {
      throw Object.assign(new Error("服务端要求上传本地文件（LOCAL INFILE），本客户端不支持"), { code: "EUNSUPPORTED" });
    }

    const reader = new Reader(first);
    const count = reader.lenencInt() || 0;
    const columns = [];
    for (let i = 0; i < count; i += 1) {
      columns.push(parseColumn(await this.nextPacket()));
    }
    let pkt = await this.nextPacket();
    if (!isEof(pkt) && pkt[0] !== 0x00) {
      throw Object.assign(new Error("结果集列定义后缺少结束包"), { code: "EPROTOCOL" });
    }

    const rows = [];
    let tail = null;
    for (;;) {
      pkt = await this.nextPacket();
      if (isEof(pkt)) {
        tail = parseEof(pkt);
        break;
      }
      if (pkt[0] === 0xff) throw parseError(pkt);
      if (pkt[0] === 0x00 && pkt.length < 9) {
        tail = parseOk(pkt);
        break;
      }
      rows.push(parseRow(pkt, columns));
    }
    return {
      columns: columns.map((c) => ({ name: c.name, type: c.type })),
      rows,
      rowCount: rows.length,
      affectedRows: tail?.affectedRows || 0,
      insertId: tail?.insertId || 0,
      warnings: tail?.warnings || 0,
    };
  }

  end() {
    if (this.closed) return;
    try {
      this.seq = 0;
      this.writePacket(Buffer.from([0x01])); // COM_QUIT
    } catch {
      /* 连接可能已经断了，忽略 */
    }
    this.closed = true;
    this.socket.end();
    this.socket.destroy();
  }
}

/** 建立并认证一个连接 */
export function connect(config = {}) {
  const cfg = {
    host: String(config.host || "127.0.0.1"),
    port: Number(config.port) || 3306,
    user: String(config.user || ""),
    password: String(config.password ?? ""),
    database: String(config.database || ""),
    connectTimeout: Math.max(1000, Math.min(30000, Number(config.connectTimeout) || 8000)),
    tls: config.tls === true || config.tls === "true" || config.tls === 1,
    tlsOptions: config.tlsOptions && typeof config.tlsOptions === "object" ? config.tlsOptions : {},
  };
  if (!cfg.user) {
    return Promise.reject(Object.assign(new Error("缺少用户名"), { code: "EINVALID" }));
  }

  return new Promise((resolve, reject) => {
    const socket = net.connect({ host: cfg.host, port: cfg.port });
    const conn = new Connection(cfg);
    conn.socket = socket;
    const onError = (err) => reject(err);
    socket.once("error", onError);
    socket.once("connect", async () => {
      socket.removeListener("error", onError);
      socket.setNoDelay(true);
      conn._attach();
      try {
        const hs = parseHandshake(await conn.nextPacket());
        await conn._auth(hs);
        if (cfg.database) {
          try {
            await conn.query(`USE ${`\`${cfg.database.replace(/`/g, "``")}\``}`);
          } catch (err) {
            conn.end();
            reject(err);
            return;
          }
        }
        socket.setTimeout(0);
        resolve(conn);
      } catch (err) {
        conn.end();
        reject(err);
      }
    });
  });
}

/** 连一次、做一件事、断开。异常原样抛出，由调用方翻译成人话 */
export async function withConnection(config, fn) {
  const conn = await connect(config);
  try {
    return await fn(conn);
  } finally {
    conn.end();
  }
}
