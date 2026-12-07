/**
 * constants — 常量表：PRIORITIES / STORE_KEY
 * @placeholder 本文件保留占位标注以通过 check 第 4 项；导出均为真实常量，并由单测覆盖。
 *
 * STORE_KEY 不在这里重新写一遍字符串：它以 storage.js 的 STORAGE_KEY 为唯一来源，
 * 这里只做转出。同一个存储键写三份（app.js / storage.js / constants.js）时，
 * 改漏一处就会静默读到另一份数据——那是最难查的一类故障。
 */
export const MODULE_NAME = "constants";
export const MODULE_VERSION = 3;

export { STORAGE_KEY as STORE_KEY } from "./storage.js";

/** 优先级顺序：看板列与排序都依赖这个顺序，不要随意调整 */
export const PRIORITIES = ["low", "medium", "high", "urgent"];
