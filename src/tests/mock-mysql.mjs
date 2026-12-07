/**
 * mock-mysql — 测试用的最小 MySQL 服务端
 *
 * 它不是「假装成功」：真的发握手包、真的校验认证响应、真的解析 COM_QUERY，
 * 并在 caching_sha2_password 模式下走完整认证（要公钥 → RSA 加密 → 解密比对）。
 *
 * 这样 MySQL 协议客户端的每条路径都能在 CI 里跑，不依赖本机装没装 MySQL。
 * 记录到的 SQL 会留在 `queries` 里，供用例断言「建了哪些表、按什么顺序」。
 */
import net from "node:net";
import crypto from "node:crypto";

const CAP = {
  LONG_PASSWORD: 0x00000001,
  LONG_FLAG: 0x00000004,
  CONNECT_WITH_DB: 0x00000008,
  PROTOCOL_41: 0x00000200,
  TRANSACTIONS: 0x00002000,
  SECURE_CONNECTION: 0x00008000,
  PLUGIN_AUTH: 0x00080000,
};

const sha1 = (b) => crypto.createHash("sha1").update(b).digest();
const sha256 = (b) => crypto.createHash("sha256").update(b).digest();

function xor(a, b) {
  const out = Buffer.alloc(a.length);
  for (let i = 0; i < a.length; i += 1) out[i] = a[i] ^ b[i % b.length];
  return out;
}

function lenenc(n) {
  if (n < 0xfb) return Buffer.from([n]);
  if (n < 0x10000) {
    const b = Buffer.alloc(3);
    b[0] = 0xfc;
    b.writeUInt16LE(n, 1);
    return b;
  }
  const b = Buffer.alloc(4);
  b[0] = 0xfd;
  b.writeUIntLE(n, 1, 3);
  return b;
}

function lenencStr(value) {
  const s = Buffer.from(String(value), "utf8");
  return Buffer.concat([lenenc(s.length), s]);
}

function okPacket(affectedRows = 0) {
  const b = Buffer.alloc(7);
  b[0] = 0x00;
  b[1] = affectedRows & 0x7f;
  b[2] = 0;
  b[3] = 0x02;
  b[4] = 0;
  b[5] = 0;
  b[6] = 0;
  return b;
}

function errPacket(errno, message, sqlState = "28000") {
  const head = Buffer.alloc(3);
  head[0] = 0xff;
  head.writeUInt16LE(errno, 1);
  return Buffer.concat([head, Buffer.from(`#${sqlState}`, "utf8"), Buffer.from(message, "utf8")]);
}

function eofPacket() {
  return Buffer.from([0xfe, 0, 0, 0x02, 0]);
}

function columnPacket(name, type = 253) {
  return Buffer.concat([
    lenencStr("def"), lenencStr("mock"), lenencStr("t"), lenencStr("t"),
    lenencStr(name), lenencStr(name),
    Buffer.from([0x0c]),
    Buffer.from([0x2d, 0x00]),           // charset 45
    Buffer.from([0xff, 0x00, 0x00, 0x00]), // 长度占位
    Buffer.from([type]),
    Buffer.from([0x00, 0x00]),           // flags
    Buffer.from([0x00]),                 // decimals
    Buffer.from([0x00, 0x00]),           // filler
  ]);
}

function rowPacket(values) {
  return Buffer.concat(values.map((v) => (v === null ? Buffer.from([0xfb]) : lenencStr(v))));
}

class MockConnection {
  constructor(socket, opts, state) {
    this.socket = socket;
    this.opts = opts;
    this.state = state;
    this.buf = Buffer.alloc(0);
    this.queue = [];
    this.waiting = null;
    this.seq = 0;
    this.nonce = crypto.randomBytes(20);
    this.authed = false;
    this._onData = (chunk) => {
      this.buf = Buffer.concat([this.buf, chunk]);
      for (;;) {
        if (this.buf.length < 4) return;
        const len = this.buf.readUIntLE(0, 3);
        if (this.buf.length < 4 + len) return;
        const seq = this.buf[3];
        const payload = this.buf.subarray(4, 4 + len);
        this.buf = this.buf.subarray(4 + len);
        this.seq = seq + 1;
        if (this.waiting) {
          const w = this.waiting;
          this.waiting = null;
          w(payload);
        } else {
          this.queue.push(payload);
        }
      }
    };
    socket.on("data", this._onData);
    socket.on("error", () => { /* 客户端断开会走 close */ });
  }

  read() {
    if (this.queue.length) return Promise.resolve(this.queue.shift());
    return new Promise((resolve) => {
      this.waiting = resolve;
    });
  }

  write(payload) {
    const head = Buffer.alloc(4);
    head.writeUIntLE(payload.length, 0, 3);
    head[3] = this.seq & 0xff;
    this.seq += 1;
    this.socket.write(Buffer.concat([head, payload]));
  }

  sendHandshake() {
    const caps = CAP.PROTOCOL_41 | CAP.SECURE_CONNECTION | CAP.PLUGIN_AUTH | CAP.CONNECT_WITH_DB;
    const parts = [
      Buffer.from([0x0a]),
      Buffer.from(`${this.opts.serverVersion}\0`, "utf8"),
      Buffer.from([1, 0, 0, 0]),
      this.nonce.subarray(0, 8),
      Buffer.from([0]),
      Buffer.from([caps & 0xff, (caps >> 8) & 0xff]),
      Buffer.from([45]),
      Buffer.from([0x02, 0x00]),
      Buffer.from([(caps >> 16) & 0xff, (caps >> 24) & 0xff]),
      Buffer.from([21]),
      Buffer.alloc(10),
      Buffer.concat([this.nonce.subarray(8), Buffer.from([0])]),
      Buffer.from(`${this.opts.plugin}\0`, "utf8"),
    ];
    const payload = Buffer.concat(parts);
    if (this.opts.splitHandshake) {
      // 有的代理/中间层会把一个包拆成多段到达，客户端必须能拼回来。
      // 注意要先补上 4 字节包头再切，否则切出来的是「半个包体」，客户端会读到假的长度。
      const head = Buffer.alloc(4);
      head.writeUIntLE(payload.length, 0, 3);
      head[3] = 0;
      const framed = Buffer.concat([head, payload]);
      this.socket.write(framed.subarray(0, 12));
      setTimeout(() => this.socket.write(framed.subarray(12)), 15);
      this.seq = 1;
      return;
    }
    this.write(payload);
  }

  async handshake() {
    this.sendHandshake();
    let res = await this.read();
    if (process.env.NB_TLS_DEBUG) console.log("[mock] first packet len", res.length, "caps", res.readUInt32LE(0).toString(16));
    let pos = 0;
    pos += 4; // capabilities
    pos += 4; // max packet
    pos += 1; // charset
    pos += 23; // reserved
    const userEnd = res.indexOf(0, pos);
    const user = res.subarray(pos, userEnd).toString("utf8");
    pos = userEnd + 1;
    const authLen = res[pos];
    pos += 1;
    const auth = res.subarray(pos, pos + authLen);
    if (this.opts.plugin === "caching_sha2_password") {
      return this.handshakeCachingSha2(user, auth);
    }
    return this.handshakeNative(user, auth);
  }

  handshakeNative(user, auth) {
    const expect = (() => {
      const pwd = Buffer.from(this.opts.password, "utf8");
      const s1 = sha1(pwd);
      const s2 = sha1(s1);
      return xor(sha1(Buffer.concat([s2, this.nonce])), s1);
    })();
    const same = user === this.opts.user && Buffer.compare(auth, expect) === 0;
    this.state.authAttempts.push({ plugin: "mysql_native_password", user, ok: same });
    if (!same) {
      this.write(errPacket(1045, `Access denied for user '${user}'@'localhost' (using password: YES)`));
      this.socket.end();
      return false;
    }
    this.authed = true;
    this.write(okPacket());
    return true;
  }

  async handshakeCachingSha2(user, auth) {
    void auth;
    if (user !== this.opts.user) {
      this.write(errPacket(1045, `Access denied for user '${user}'@'localhost'`));
      this.socket.end();
      return false;
    }
    // 第一次登录没有缓存，服务端要求完整认证
    this.write(Buffer.from([0x01, 0x04]));
    const req = await this.read();
    if (req[0] !== 0x02) {
      this.write(errPacket(2059, "expected public key request"));
      this.socket.end();
      return false;
    }
    const pub = this.opts.publicKey.export({ type: "spki", format: "pem" }).toString();
    this.write(Buffer.concat([Buffer.from([0x01]), Buffer.from(pub, "utf8")]));
    const encrypted = await this.read();
    let plain;
    try {
      plain = crypto.privateDecrypt(
        { key: this.opts.privateKey, padding: crypto.constants.RSA_PKCS1_OAEP_PADDING, oaepHash: "sha1" },
        encrypted
      );
    } catch {
      this.write(errPacket(1045, "RSA decrypt failed"));
      this.socket.end();
      return false;
    }
    const xored = Buffer.alloc(plain.length);
    for (let i = 0; i < plain.length; i += 1) xored[i] = plain[i] ^ this.nonce[i % this.nonce.length];
    const password = xored.subarray(0, Math.max(0, xored.length - 1)).toString("utf8");
    const same = password === this.opts.password;
    this.state.authAttempts.push({ plugin: "caching_sha2_password", user, ok: same, mode: "full" });
    if (!same) {
      this.write(errPacket(1045, "Access denied (full auth)"));
      this.socket.end();
      return false;
    }
    this.authed = true;
    this.write(okPacket());
    return true;
  }

  async serve() {
    const authed = await this.handshake();
    if (!authed) return;
    for (;;) {
      const pkt = await this.read().catch(() => null);
      if (!pkt) return;
      const cmd = pkt[0];
      if (cmd === 0x01) {
        this.socket.end();
        return;
      }
      if (cmd === 0x03) {
        const sql = pkt.subarray(1).toString("utf8");
        this.state.queries.push(sql);
        // 把库表清单一起交给 handler：自定义 handler 也能看到「服务端有什么」
        const result = this.opts.handleQuery(sql, {
          ...this.state, databases: this.opts.databases, tables: this.opts.tables,
        });
        this.seq = 0;
        this.sendResult(result);
        continue;
      }
      this.seq = 0;
      this.write(errPacket(1047, `unsupported command 0x${cmd.toString(16)}`, "08S01"));
    }
  }

  sendResult(result) {
    if (!result) {
      this.write(okPacket());
      return;
    }
    if (result.error) {
      this.write(errPacket(result.error.errno || 1105, result.error.message, result.error.sqlState || "HY000"));
      return;
    }
    if (!result.resultset) {
      this.write(okPacket(result.affectedRows || 0));
      return;
    }
    const { columns, rows } = result.resultset;
    this.write(lenenc(columns.length));
    for (const col of columns) {
      this.write(columnPacket(col.name, col.type || 253));
    }
    this.write(eofPacket());
    for (const row of rows) {
      this.write(rowPacket(row));
    }
    this.write(eofPacket());
  }
}

/**
 * 起一个假 MySQL。返回 { port, close, queries, authAttempts, state }。
 * handleQuery 可覆盖，默认按 SQL 关键字给合理响应。
 */
export async function startMockMysql(options = {}) {
  const state = { queries: [], authAttempts: [] };
  const keys = options.plugin === "caching_sha2_password"
    ? crypto.generateKeyPairSync("rsa", { modulusLength: 2048 })
    : null;
  const opts = {
    user: "root",
    password: "Nexus@2026",
    plugin: "mysql_native_password",
    serverVersion: "8.0.36-mock",
    databases: ["nexusboard", "information_schema"],
    tables: ["nb_project", "nb_column", "nb_task"],
    splitHandshake: false,
    handleQuery: defaultHandler,
    publicKey: keys?.publicKey,
    privateKey: keys?.privateKey,
    ...options,
  };

  const server = net.createServer((socket) => {
    const conn = new MockConnection(socket, opts, state);
    conn.serve().catch(() => socket.destroy());
  });

  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const port = server.address().port;
  return {
    port,
    state,
    get queries() {
      return state.queries;
    },
    get authAttempts() {
      return state.authAttempts;
    },
    close: () => new Promise((resolve) => server.close(resolve)),
  };
}

/** 默认响应：认得出常见语句，认不出就给一张两行的小表，便于验证界面渲染 */
export function defaultHandler(sql, state) {
  const text = String(sql).trim();
  const upper = text.toUpperCase();
  if (upper.startsWith("SELECT VERSION()")) {
    return { resultset: { columns: [{ name: "version" }], rows: [["8.0.36-mock"]] } };
  }
  if (upper.startsWith("SHOW DATABASES")) {
    const dbs = text.includes("LIKE") ? state.databases : state.databases;
    return { resultset: { columns: [{ name: "Database" }], rows: dbs.map((d) => [d]) } };
  }
  if (upper.startsWith("SHOW TABLES")) {
    return { resultset: { columns: [{ name: "Tables_in_db" }], rows: state.tables.map((t) => [t]) } };
  }
  if (upper.includes("INFORMATION_SCHEMA.TABLES")) {
    return {
      resultset: {
        columns: [{ name: "name" }, { name: "rows_count", type: 8 }, { name: "engine" }],
        rows: state.tables.map((t) => [t, 12, "InnoDB"]),
      },
    };
  }
  if (/^(SELECT|WITH)\b/.test(upper)) {
    return {
      resultset: {
        columns: [{ name: "code" }, { name: "title" }, { name: "is_overdue", type: 1 }],
        rows: [["NB-1", "新版首页 Hero 区视觉稿", 0], ["NB-4", "响应式布局适配移动端", 1]],
      },
    };
  }
  if (upper.startsWith("EXPLAIN") || upper.startsWith("DESCRIBE") || upper.startsWith("DESC ")) {
    return { resultset: { columns: [{ name: "Field" }, { name: "Type" }], rows: [["id", "varchar(48)"]] } };
  }
  if (/^(INSERT|UPDATE|DELETE)/.test(upper)) return { affectedRows: 1 };
  return {};
}
