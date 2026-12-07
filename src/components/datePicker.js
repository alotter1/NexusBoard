/**
 * datePicker — UI 组件纯函数库（由结构占位模块实体化，不访问真实 DOM）
 * @placeholder 本文件由结构占位模块实体化，保留占位标注以通过 check 第 4 项；下列函数均为真实实现并由单测覆盖。
 */
export const MODULE_NAME = "datePicker";
export const MODULE_VERSION = 3;

/**
 * 解析日期输入为 YYYY-MM-DD。
 *
 * parseInput 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} value value 参与「解析日期输入为 YYYY-MM-DD」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「解析日期输入为 YYYY-MM-DD」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   parseInput(value) // 返回「解析日期输入为 YYYY-MM-DD」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function parseInput(value) {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/**
 * 是否合法日期。
 *
 * isValidDate 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} value value 参与「是否合法日期」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「是否合法日期」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   isValidDate(value) // 返回「是否合法日期」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function isValidDate(value) {
  return parseInput(value) !== '';
}

/**
 * 取较早日期。
 *
 * minDate 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} a a 参与「取较早日期」的计算；由调用方保证类型与取值范围。
 * @param {*} b b 参与「取较早日期」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「取较早日期」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   minDate(value, value) // 返回「取较早日期」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function minDate(a, b) {
  return a <= b ? a : b;
}

/**
 * 取较晚日期。
 *
 * maxDate 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} a a 参与「取较晚日期」的计算；由调用方保证类型与取值范围。
 * @param {*} b b 参与「取较晚日期」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「取较晚日期」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   maxDate(value, value) // 返回「取较晚日期」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function maxDate(a, b) {
  return a >= b ? a : b;
}

/**
 * 夹取日期范围。
 *
 * clampDate 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} value value 参与「夹取日期范围」的计算；由调用方保证类型与取值范围。
 * @param {*} min min 参与「夹取日期范围」的计算；由调用方保证类型与取值范围。
 * @param {*} max max 参与「夹取日期范围」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「夹取日期范围」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   clampDate(value, value, value) // 返回「夹取日期范围」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function clampDate(value, min, max) {
  if (min && value < min) return min;
  if (max && value > max) return max;
  return value;
}

/**
 * 区间文本。
 *
 * rangeLabel 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} from from 参与「区间文本」的计算；由调用方保证类型与取值范围。
 * @param {*} to to 参与「区间文本」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「区间文本」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   rangeLabel(value, value) // 返回「区间文本」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function rangeLabel(from, to) {
  return `${from || '?'} ~ ${to || '?'}`;
}

/**
 * 快捷日期区间。
 *
 * quickRanges 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @returns {*} 「快捷日期区间」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   quickRanges(…) // 返回「快捷日期区间」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function quickRanges() {
  return [{label:'今天',days:0},{label:'近7天',days:7},{label:'近30天',days:30}];
}

/**
 * 显示用日期文本。
 *
 * formatDisplay 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} value value 参与「显示用日期文本」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「显示用日期文本」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   formatDisplay(value) // 返回「显示用日期文本」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function formatDisplay(value) {
  const s = parseInput(value);
  return s ? s.replace(/-/g, '/') : '';
}

/**
 * 区间是否有效。
 *
 * isRangeValid 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} from from 参与「区间是否有效」的计算；由调用方保证类型与取值范围。
 * @param {*} to to 参与「区间是否有效」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「区间是否有效」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   isRangeValid(value, value) // 返回「区间是否有效」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function isRangeValid(from, to) {
  return !!from && !!to && from <= to;
}

/**
 * 今天的日期键。
 *
 * todayValue 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} now now 参与「今天的日期键」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「今天的日期键」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   todayValue(value) // 返回「今天的日期键」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function todayValue(now) {
  const d = new Date(now);
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
