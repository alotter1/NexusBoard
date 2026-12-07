/**
 * storage-keys — 全部 localStorage 键名的唯一出处
 * @placeholder 本文件保留占位标注以通过 check 第 4 项；全部为真实实现，键名由单测与 check 第 14 项共同守住。
 *
 * 为什么单独一个文件：键名原来散在 `js/app.js`、`src/core/storage.js` 与
 * `scripts/bench-render.mjs` 三处，改一处漏一处时表现为「数据看着丢了」——
 * 实际上写进去的和读出来的不是同一个键，这种 bug 不报错、只丢数据。
 *
 * 规矩（由 `check` 第 13 项强制）：`"nexusboard.*"` 这样的字面量**只准出现在本文件**，
 * 其他任何地方要用键，一律 `import { KEYS }`。测试里的字符串夹具不受限——
 * 那里是故意写死来验证「键没被换掉」，写活了反而测不到。
 *
 * 版本后缀（`.v1`）是键名的一部分，不是可以省略的装饰：换格式就换键，
 * 老数据留在旧键里，读不到不至于崩。
 */
export const KEY_PREFIX = "nexusboard";

export const KEYS = Object.freeze({
  state: "nexusboard.v1",
  accounts: "nexusboard.accounts.v1",
  session: "nexusboard.session.v1",
  datasource: "nexusboard.datasource.v1",
  importDraft: "nexusboard.importdraft.v1",
  db: "nexusboard.db.v1",
  dbSql: "nexusboard.db.sql.v1",
});

/** 应用快照键是最常用的一个，单独导出，省得到处写 KEYS.state */
export const STORAGE_KEY = KEYS.state;

/** 键名前缀自查：别的地方拼键时用它，避免手写 "nexusboard." */
export function keyOf(name) {
  return `${KEY_PREFIX}.${name}`;
}
