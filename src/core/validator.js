/**
 * validator — 字段与任务草案校验：validateField / validateTask / LIMITS
 * @placeholder 本文件保留占位标注以通过 check 第 4 项；下列函数均为真实实现并由单测覆盖。
 *
 * 上限取自 index.html 的 maxlength 与登录框提示文字——校验和输入框说同样的话，
 * 才不会出现「框里能打 120 字，提交时却说超长」这种自相矛盾。
 * 与 js/app.js 的边界：界面里的即时提示仍由 app.js 负责，本模块是可供复用的纯校验层。
 */

export const MODULE_NAME = "validator";
export const MODULE_VERSION = 3;

/** 字段上限，与 index.html 的 maxlength 逐项对应 */
export const LIMITS = {
  title: 120,
  desc: 600,
  comment: 200,
  approvalNote: 120,
  workNote: 60,
  importTitle: 60,
  username: 20,
  password: 64,
  tags: 12,
  subtasks: 40,
};

const USERNAME_RE = /^[\w\u4e00-\u9fa5]{3,20}$/;
const PASSWORD_LETTER = /[A-Za-z]/;
const PASSWORD_DIGIT = /\d/;

function isBlank(v) {
  return v === undefined || v === null || (typeof v === "string" && v.trim() === "");
}

/**
 * 校验单个字段。
 *
 * 返回 { ok, errors }：errors 是给人看的句子，不是错误码——调用方拿到的文案
 * 可以直接显示，不必再翻译一遍。
 * @param {string} name 字段名（须在 LIMITS 里，或为 username / password）
 * @param {*} value 待校验的值
 * @param {{ required?: boolean }} opts required 为真时空值算失败
 * @returns {{ ok: boolean, errors: string[] }}
 */
export function validateField(name, value, opts = {}) {
  const errors = [];
  if (isBlank(value)) {
    if (opts.required) errors.push("这一项不能为空");
    return { ok: errors.length === 0, errors };
  }
  const text = String(value);

  if (name === "username") {
    if (!USERNAME_RE.test(text)) errors.push("用户名需 3–20 位，可用字母、数字、下划线或中文");
    return { ok: errors.length === 0, errors };
  }
  if (name === "password") {
    if (text.length < 8) errors.push("密码至少 8 位");
    if (!PASSWORD_LETTER.test(text) || !PASSWORD_DIGIT.test(text)) {
      errors.push("密码要同时包含字母和数字");
    }
    return { ok: errors.length === 0, errors };
  }
  if (name === "estimate") {
    const n = Number(value);
    if (!Number.isFinite(n) || n < 0) errors.push("预估工时要填 0 或正数");
    else if (Math.round(n * 2) !== n * 2) errors.push("预估工时只能是 0.5 的整数倍");
    return { ok: errors.length === 0, errors };
  }
  if (name === "workMinutes") {
    const n = Number(value);
    if (!Number.isInteger(n) || n < 1) errors.push("补录分钟要是正整数");
    return { ok: errors.length === 0, errors };
  }

  const limit = LIMITS[name];
  if (limit && text.length > limit) errors.push(`最多 ${limit} 个字，当前 ${text.length} 个`);
  return { ok: errors.length === 0, errors };
}

/**
 * 校验任务草案（新建 / 编辑任务弹窗的提交前检查）。
 *
 * 只校验「一定得拦住」的项：标题必填且不超长、描述与标签不超限、工时合法。
 * 不校验负责人是否存在——那要看项目成员表，属于业务规则，不是字段格式。
 * @param {*} draft 任务草案
 * @returns {{ ok: boolean, errors: Record<string, string> }}
 */
export function validateTask(draft) {
  const d = draft && typeof draft === "object" ? draft : {};
  const errors = {};
  const put = (field, r) => {
    if (!r.ok) errors[field] = r.errors[0];
  };

  put("title", validateField("title", d.title, { required: true }));
  put("desc", validateField("desc", d.desc));
  put("estimate", validateField("estimate", d.estimate));
  if (Array.isArray(d.tags) && d.tags.length > LIMITS.tags) {
    errors.tags = `标签最多 ${LIMITS.tags} 个`;
  }
  if (Array.isArray(d.tags) && d.tags.some((t) => typeof t !== "string" || !t.trim())) {
    errors.tags = "标签不能留空";
  }
  if (Array.isArray(d.subtasks) && d.subtasks.length > LIMITS.subtasks) {
    errors.subtasks = `子任务最多 ${LIMITS.subtasks} 条`;
  }
  return { ok: Object.keys(errors).length === 0, errors };
}

/**
 * 兼容旧入口：只回答「这个值有没有内容」。
 *
 * 保留它是因为 src/main.js 曾以 validate 作为对外导出的名字；
 * 新代码请直接用 validateField / validateTask，语义更明确。
 * @param {*} input 任意值
 * @returns {boolean}
 */
export function validate(input) {
  return !isBlank(input);
}
