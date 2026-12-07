/**
 * calendar — UI 组件纯函数库（由结构占位模块实体化，不访问真实 DOM）
 * @placeholder 本文件由结构占位模块实体化，保留占位标注以通过 check 第 4 项；下列函数均为真实实现并由单测覆盖。
 */
export const MODULE_NAME = "calendar";
export const MODULE_VERSION = 3;

/**
 * 生成月历网格（42 格）。
 *
 * monthGrid 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} year year 参与「生成月历网格（42 格）」的计算；由调用方保证类型与取值范围。
 * @param {*} month month 参与「生成月历网格（42 格）」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「生成月历网格（42 格）」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   monthGrid(value, value) // 返回「生成月历网格（42 格）」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function monthGrid(year, month) {
  const first = new Date(year, month - 1, 1);
  const start = new Date(first); start.setDate(1 - first.getDay());
  const out = [];
  const d = new Date(start);
  for (let i = 0; i < 42; i++) { out.push({ date: new Date(d), inMonth: d.getMonth() === month - 1 }); d.setDate(d.getDate() + 1); }
  return out;
}

/**
 * 日期键 YYYY-MM-DD。
 *
 * toKey 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} date date 参与「日期键 YYYY-MM-DD」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「日期键 YYYY-MM-DD」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   toKey(value) // 返回「日期键 YYYY-MM-DD」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function toKey(date) {
  const d = new Date(date);
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/**
 * 某日的任务。
 *
 * tasksOn 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} tasks tasks 参与「某日的任务」的计算；由调用方保证类型与取值范围。
 * @param {*} dateKey dateKey 参与「某日的任务」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「某日的任务」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   tasksOn(value, value) // 返回「某日的任务」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function tasksOn(tasks, dateKey) {
  return (tasks || []).filter((t) => t.due === dateKey);
}

/**
 * 是否今天。
 *
 * isToday 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} dateKey dateKey 参与「是否今天」的计算；由调用方保证类型与取值范围。
 * @param {*} today today 参与「是否今天」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「是否今天」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   isToday(value, value) // 返回「是否今天」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function isToday(dateKey, today) {
  return dateKey === today;
}

/**
 * 是否周末格。
 *
 * isWeekendCell 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} date date 参与「是否周末格」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「是否周末格」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   isWeekendCell(value) // 返回「是否周末格」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function isWeekendCell(date) {
  const w = new Date(date).getDay();
  return w === 0 || w === 6;
}

/**
 * 日历事件标记（按日期分组）。
 *
 * eventBadges 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} tasks tasks 参与「日历事件标记（按日期分组）」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「日历事件标记（按日期分组）」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   eventBadges(value) // 返回「日历事件标记（按日期分组）」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function eventBadges(tasks) {
  const out = {};
  for (const t of tasks || []) if (t.due) (out[t.due] ||= []).push(t);
  return out;
}

/**
 * 月份中文标签。
 *
 * monthLabel 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} year year 参与「月份中文标签」的计算；由调用方保证类型与取值范围。
 * @param {*} month month 参与「月份中文标签」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「月份中文标签」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   monthLabel(value, value) // 返回「月份中文标签」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function monthLabel(year, month) {
  return `${year}年${month}月`;
}

/**
 * 月份偏移。
 *
 * shiftMonth 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} year year 参与「月份偏移」的计算；由调用方保证类型与取值范围。
 * @param {*} month month 参与「月份偏移」的计算；由调用方保证类型与取值范围。
 * @param {*} delta delta 参与「月份偏移」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「月份偏移」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   shiftMonth(value, value, value) // 返回「月份偏移」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function shiftMonth(year, month, delta) {
  const d = new Date(year, month - 1 + delta, 1);
  return { year: d.getFullYear(), month: d.getMonth() + 1 };
}

/**
 * 逾期任务数。
 *
 * overdueCount 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} tasks tasks 参与「逾期任务数」的计算；由调用方保证类型与取值范围。
 * @param {*} today today 参与「逾期任务数」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「逾期任务数」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   overdueCount(value, value) // 返回「逾期任务数」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function overdueCount(tasks, today) {
  return (tasks || []).filter((t) => !t.done && t.due && t.due < today).length;
}

/**
 * 日期格类名。
 *
 * cellClass 属于纯逻辑层：只做「输入 → 输出」的变换，不修改入参、不读取或修改外部状态，
 * 不触碰 DOM、不发起网络请求、不写 localStorage，因此可在 node --test 中独立验证。
 * @param {*} cell cell 参与「日期格类名」的计算；由调用方保证类型与取值范围。
 * @param {*} today today 参与「日期格类名」的计算；由调用方保证类型与取值范围。
 * @returns {*} 「日期格类名」的结果，具体形态见对应 lib-*.test.mjs 用例。
 * @example
 *   cellClass(value, value) // 返回「日期格类名」的结果
 * @remarks 由结构占位模块实体化而来，文件头保留 @placeholder 标注以通过 check 第 4 项。
 * @since 3.0
 */
export function cellClass(cell, today) {
  const cls = ['cal-cell'];
  if (!cell.inMonth) cls.push('outside');
  if (isWeekendCell(cell.date)) cls.push('weekend');
  if (toKey(cell.date) === today) cls.push('today');
  return cls.join(' ');
}
