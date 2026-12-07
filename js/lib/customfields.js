/**
 * customfields — 自定义字段的类型、校验与取值格式化
 *
 * 字段定义：{ id, key, label, type, options[], required, unit }
 * 任务值存 task.fields[key]，查询里用 field.<key> 访问。
 */
export const FIELD_TYPES = [
  { id: "text", label: "文本" },
  { id: "number", label: "数字" },
  { id: "select", label: "单选" },
  { id: "date", label: "日期" },
  { id: "checkbox", label: "勾选" },
];

export const TYPE_IDS = FIELD_TYPES.map((t) => t.id);

/** 由标签生成稳定的 key；中文直接保留（查询语法支持中文标识符） */
export function keyFromLabel(label, existingKeys = []) {
  const base = String(label || "")
    .trim()
    .replace(/\s+/g, "_")
    .replace(/[^\w\u4e00-\u9fa5-]/g, "")
    .slice(0, 24) || "field";
  let key = base;
  let n = 2;
  while (existingKeys.includes(key)) {
    key = `${base}_${n}`;
    n += 1;
  }
  return key;
}

/** 字段定义校验；existing 用于查重（编辑时排除自身 id） */
export function validateDef(def, existing = []) {
  const errors = [];
  const label = String(def?.label || "").trim();
  if (!label) errors.push("字段名称不能为空");
  if (label.length > 20) errors.push("字段名称不超过 20 字");
  if (!TYPE_IDS.includes(def?.type)) errors.push("字段类型无效");

  const key = String(def?.key || "").trim();
  if (!key) errors.push("字段 key 不能为空");
  if (key && !/^[\w\u4e00-\u9fa5.-]+$/.test(key)) errors.push("key 只能包含字母、数字、下划线、点、连字符或中文");
  if (key && existing.some((f) => f.key === key && f.id !== def.id)) errors.push(`key「${key}」已被占用`);

  if (def?.type === "select") {
    const options = (def.options || []).map((o) => String(o).trim()).filter(Boolean);
    if (!options.length) errors.push("单选字段至少要有一个选项");
    if (new Set(options).size !== options.length) errors.push("选项不能重复");
  }

  return { ok: errors.length === 0, errors };
}

/** 规范化定义：去空格、去重选项、补默认值 */
export function normalizeDef(def) {
  return {
    id: String(def.id || ""),
    key: String(def.key || "").trim(),
    label: String(def.label || "").trim(),
    type: TYPE_IDS.includes(def.type) ? def.type : "text",
    options: (def.options || []).map((o) => String(o).trim()).filter(Boolean),
    required: !!def.required,
    unit: String(def.unit || "").trim(),
  };
}

/** 按类型转换用户输入；空值统一为 ""（checkbox 为 false） */
export function coerceValue(def, raw) {
  if (!def) return raw;
  switch (def.type) {
    case "number": {
      if (raw === "" || raw == null) return "";
      const n = Number(raw);
      return Number.isFinite(n) ? n : "";
    }
    case "checkbox":
      return raw === true || raw === "true" || raw === "on" || raw === 1;
    case "date":
      return /^\d{4}-\d{2}-\d{2}$/.test(String(raw || "")) ? String(raw) : "";
    default:
      return String(raw ?? "").trim();
  }
}

/** 展示值；空值返回空串，调用方决定是否隐藏 */
export function displayValue(def, value) {
  if (!def) return String(value ?? "");
  switch (def.type) {
    case "checkbox":
      return value ? "是" : "";
    case "number":
      return value === "" || value == null ? "" : `${value}${def.unit || ""}`;
    case "select":
      return String(value || "");
    default:
      return String(value ?? "");
  }
}

/** 必填但为空的字段标签列表 */
export function missingRequired(task, defs) {
  const fields = task?.fields || {};
  return (defs || [])
    .filter((def) => def.required)
    .filter((def) => {
      const value = fields[def.key];
      if (def.type === "checkbox") return value !== true;
      return value === "" || value == null;
    })
    .map((def) => def.label);
}

/** 卡片上最多展示两个字段，避免把卡片撑高 */
export function cardChips(task, defs, limit = 2) {
  const chips = [];
  for (const def of defs || []) {
    const text = displayValue(def, task?.fields?.[def.key]);
    if (!text) continue;
    chips.push({ key: def.key, label: def.label, text });
    if (chips.length >= limit) break;
  }
  return chips;
}
