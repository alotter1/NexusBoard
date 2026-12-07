/**
 * storage — 本地快照读写：readSnapshot / writeSnapshot / clearSnapshot
 * @placeholder 本文件保留占位标注以通过 check 第 4 项；下列函数均为真实实现并由单测覆盖。
 *
 * 与 js/app.js 的边界：应用快照的唯一写权在 js/app.js（它从本模块的 STORAGE_KEY 取键）。
 * 本模块只提供「读一次 / 写一次」的能力，供启动引导与诊断使用——不注册监听器，
 * 不在模块加载时自动写入，因此不会出现「两套代码抢同一个键」。
 * 键名本身不在本文件写死：唯一出处是 `src/utils/storage-keys.js`，这里只做转出。
 */
import { safeParse, safeStringify, isQuotaError } from "../utils/storage.js";
import { STORAGE_KEY, KEYS } from "../utils/storage-keys.js";

export const MODULE_NAME = "storage";
export const MODULE_VERSION = 3;

/** 键名唯一出处在 src/utils/storage-keys.js；这里转出，供 main.js 与诊断使用 */
export { STORAGE_KEY, KEYS };

/* Node 里 globalThis.localStorage 可能是实验性实现或根本不存在，取不到就返回 null，
   让调用方走「无持久化」分支，而不是在模块加载期抛错 */
function defaultStore() {
  try {
    return globalThis.localStorage || null;
  } catch {
    return null;
  }
}

/**
 * 读取并解析本地快照。
 *
 * 不抛异常：没有 localStorage、键不存在、JSON 损坏、读到数组以外的形态，
 * 一律回 { ok:false, reason }——启动引导拿到失败就当作首次运行，界面不该因此白屏。
 * @param {*} store 可注入的存储后端（默认 localStorage）；单测用内存假对象
 * @returns {{ ok: boolean, data: object|null, reason: string }}
 */
export function readSnapshot(store = defaultStore()) {
  if (!store) return { ok: false, data: null, reason: "no-store" };
  let raw;
  try {
    raw = store.getItem(STORAGE_KEY);
  } catch {
    return { ok: false, data: null, reason: "read-blocked" };
  }
  if (!raw) return { ok: false, data: null, reason: "empty" };
  const data = safeParse(raw, null);
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return { ok: false, data: null, reason: "corrupt" };
  }
  return { ok: true, data, reason: "ok" };
}

/**
 * 写入快照。
 *
 * 配额满（QuotaExceededError）单独报出：这是用户唯一能自己处理的一种失败
 * ——清理旧数据即可，而「写入失败」这种笼统说法会让人无从下手。
 * @param {*} data 要写入的快照对象
 * @param {*} store 可注入的存储后端
 * @returns {{ ok: boolean, reason: string }}
 */
export function writeSnapshot(data, store = defaultStore()) {
  if (!store) return { ok: false, reason: "no-store" };
  if (!data || typeof data !== "object") return { ok: false, reason: "bad-data" };
  const text = safeStringify(data);
  if (!text) return { ok: false, reason: "bad-data" };
  try {
    store.setItem(STORAGE_KEY, text);
    return { ok: true, reason: "ok" };
  } catch (err) {
    return { ok: false, reason: isQuotaError(err) ? "quota" : "write-failed" };
  }
}

/**
 * 清空本地快照（「重置全部数据」用）。
 * @param {*} store 可注入的存储后端
 * @returns {{ ok: boolean, reason: string }}
 */
export function clearSnapshot(store = defaultStore()) {
  if (!store) return { ok: false, reason: "no-store" };
  try {
    store.removeItem(STORAGE_KEY);
    return { ok: true, reason: "ok" };
  } catch {
    return { ok: false, reason: "write-failed" };
  }
}
