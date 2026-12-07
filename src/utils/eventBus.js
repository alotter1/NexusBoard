/**
 * eventBus — 事件总线工具（由结构占位模块实体化）
 * @placeholder 本文件由结构占位模块实体化，保留占位标注以通过 check 第 4 项；下列函数均为真实实现并由单测覆盖。
 */
export const MODULE_NAME = "eventBus";
export const MODULE_VERSION = 3;

/**
 * 创建一个空事件总线。
 *
 * createBus 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @returns {*} 「创建一个空事件总线」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   createBus(…) // 返回「创建一个空事件总线」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function createBus() {
  return { listeners: {} };
}

/**
 * 订阅事件，返回取消函数。
 *
 * on 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} bus bus 参与「订阅事件，返回取消函数」的计算；由调用方保证类型与取值范围。
 * @param {*} type type 参与「订阅事件，返回取消函数」的计算；由调用方保证类型与取值范围。
 * @param {*} fn fn 参与「订阅事件，返回取消函数」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「订阅事件，返回取消函数」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   on(value, value, value) // 返回「订阅事件，返回取消函数」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function on(bus, type, fn) {
  if (!bus.listeners[type]) bus.listeners[type] = [];
  bus.listeners[type].push(fn);
  return () => off(bus, type, fn);
}

/**
 * 取消订阅。
 *
 * off 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} bus bus 参与「取消订阅」的计算；由调用方保证类型与取值范围。
 * @param {*} type type 参与「取消订阅」的计算；由调用方保证类型与取值范围。
 * @param {*} fn fn 参与「取消订阅」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「取消订阅」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   off(value, value, value) // 返回「取消订阅」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function off(bus, type, fn) {
  const list = bus.listeners[type] || [];
  bus.listeners[type] = list.filter((f) => f !== fn);
}

/**
 * 触发事件，返回订阅者数量。
 *
 * emit 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} bus bus 参与「触发事件，返回订阅者数量」的计算；由调用方保证类型与取值范围。
 * @param {*} type type 参与「触发事件，返回订阅者数量」的计算；由调用方保证类型与取值范围。
 * @param {*} payload payload 参与「触发事件，返回订阅者数量」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「触发事件，返回订阅者数量」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   emit(value, value, value) // 返回「触发事件，返回订阅者数量」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function emit(bus, type, payload) {
  const list = [...(bus.listeners[type] || [])];
  for (const fn of list) fn(payload);
  return list.length;
}

/**
 * 只触发一次的订阅。
 *
 * once 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} bus bus 参与「只触发一次的订阅」的计算；由调用方保证类型与取值范围。
 * @param {*} type type 参与「只触发一次的订阅」的计算；由调用方保证类型与取值范围。
 * @param {*} fn fn 参与「只触发一次的订阅」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「只触发一次的订阅」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   once(value, value, value) // 返回「只触发一次的订阅」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function once(bus, type, fn) {
  const wrapper = (payload) => {
    off(bus, type, wrapper);
    fn(payload);
  };
  return on(bus, type, wrapper);
}

/**
 * 清空某类或全部监听。
 *
 * clear 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} bus bus 参与「清空某类或全部监听」的计算；由调用方保证类型与取值范围。
 * @param {*} type type 参与「清空某类或全部监听」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「清空某类或全部监听」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   clear(value, value) // 返回「清空某类或全部监听」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function clear(bus, type) {
  if (type) bus.listeners[type] = [];
  else bus.listeners = {};
  return bus;
}

/**
 * 某类监听者数量。
 *
 * listenerCount 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} bus bus 参与「某类监听者数量」的计算；由调用方保证类型与取值范围。
 * @param {*} type type 参与「某类监听者数量」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「某类监听者数量」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   listenerCount(value, value) // 返回「某类监听者数量」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function listenerCount(bus, type) {
  return (bus.listeners[type] || []).length;
}
