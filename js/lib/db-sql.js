/**
 * db-sql — 把看板快照翻译成 MySQL 语句（纯函数，浏览器与服务端共用）
 *
 * 分工：
 *   - 这里只生成 SQL 文本，不连库、不执行；浏览器用同一份函数做「执行前预览」，
 *     服务端拿同样的文本去跑，两边不会出现「预览一套、执行另一套」。
 *   - 表结构固定为 nb_ 前缀，字段名与快照字段一一对应，便于对照排查。
 *
 * 约定：所有标识符都过 quoteIdent（先校验字符集再反引号），所有字符串都过 sqlString。
 * 这样即使任务标题里带引号、反斜杠或 emoji，也不会把语句拼坏。
 */

export const SCHEMA_VERSION = 1;
export const DEFAULT_DATABASE = "nexusboard";
export const TABLE_PREFIX = "nb_";

const IDENT_RE = /^[A-Za-z_][A-Za-z0-9_]{0,63}$/;

/** 库名/表名只允许 ASCII 标识符：中文库名在部分客户端与备份脚本里会出问题 */
export function isValidIdentifier(name) {
  return typeof name === "string" && IDENT_RE.test(name);
}

export function quoteIdent(name) {
  const raw = String(name ?? "");
  if (!isValidIdentifier(raw)) {
    throw new Error(`标识符不合法：${raw || "(空)"}（只允许字母、数字、下划线，且不以数字开头）`);
  }
  return `\`${raw.replace(/`/g, "``")}\``;
}

const ESCAPES = {
  "\\": "\\\\",
  "'": "''",
  "\0": "\\0",
  "\n": "\\n",
  "\r": "\\r",
  "\x1a": "\\Z",
};

/** MySQL 字符串字面量。'' 与 \' 都认，这里用 '' 更接近 SQL 标准 */
export function sqlString(value) {
  const s = String(value ?? "");
  return `'${s.replace(/[\\'\0\n\r\x1a]/g, (ch) => ESCAPES[ch] || ch)}'`;
}

/** 值 → 字面量。数字原样，布尔转 1/0，空值一律 NULL */
export function sqlValue(value) {
  if (value === null || value === undefined) return "NULL";
  if (typeof value === "number") return Number.isFinite(value) ? String(value) : "NULL";
  if (typeof value === "boolean") return value ? "1" : "0";
  if (value instanceof Date) return sqlString(fmtDateTime(value.getTime()));
  return sqlString(value);
}

/** 毫秒时间戳 → 'YYYY-MM-DD HH:MM:SS'（本地时区，和看板里看到的时间一致） */
export function fmtDateTime(ts) {
  const n = Number(ts);
  if (!Number.isFinite(n) || n <= 0) return null;
  const d = new Date(n);
  const p = (v) => String(v).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
}

function fmtDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  return value;
}

/** 表清单：界面上的「将要创建什么」与文档都从这里取，避免两处各写一遍 */
export function tableCatalog() {
  return [
    {
      name: "nb_project", title: "项目", note: "每个项目一行",
      columns: [
        ["id", "VARCHAR(48)", "主键"],
        ["name", "VARCHAR(160)", "项目名"],
        ["description", "TEXT", "描述"],
        ["owner", "VARCHAR(64)", "负责人"],
        ["accent", "VARCHAR(16)", "主题色"],
        ["created_at", "DATETIME", "创建时间"],
        ["archived", "TINYINT(1)", "是否归档"],
      ],
    },
    {
      name: "nb_column", title: "阶段列", note: "看板的每一列",
      columns: [
        ["id", "VARCHAR(48)", "主键"],
        ["project_id", "VARCHAR(48)", "所属项目"],
        ["name", "VARCHAR(80)", "列名"],
        ["position", "INT", "排序"],
        ["wip_limit", "INT", "在制品上限，0 为不限"],
      ],
    },
    {
      name: "nb_task", title: "任务", note: "核心表，含完成时间与截止日",
      columns: [
        ["id", "VARCHAR(48)", "主键"],
        ["code", "VARCHAR(32)", "任务编号 NB-x"],
        ["project_id", "VARCHAR(48)", "所属项目"],
        ["column_id", "VARCHAR(48)", "所处阶段"],
        ["title", "VARCHAR(255)", "标题"],
        ["priority", "VARCHAR(16)", "low / medium / high / urgent"],
        ["assignee", "VARCHAR(64)", "负责人"],
        ["due_date", "DATE", "截止日"],
        ["estimate", "DECIMAL(6,2)", "预估工时"],
        ["progress", "TINYINT", "子任务完成百分比"],
        ["created_at", "DATETIME", "创建时间"],
        ["completed_at", "DATETIME", "完成时间，未完成是 NULL"],
      ],
    },
    {
      name: "nb_task_tag", title: "任务标签", note: "一个任务多个标签",
      columns: [["task_id", "VARCHAR(48)", "任务"], ["tag", "VARCHAR(40)", "标签"]],
    },
    {
      name: "nb_task_dependency", title: "任务依赖", note: "前置任务关系",
      columns: [["task_id", "VARCHAR(48)", "任务"], ["depends_on", "VARCHAR(48)", "前置任务"]],
    },
    {
      name: "nb_worklog", title: "工时", note: "计时与补录的记录",
      columns: [
        ["id", "VARCHAR(48)", "主键"],
        ["task_id", "VARCHAR(48)", "任务"],
        ["seconds", "INT", "时长（秒）"],
        ["note", "VARCHAR(120)", "说明"],
        ["author", "VARCHAR(64)", "记录人"],
        ["logged_at", "DATETIME", "记录时间"],
      ],
    },
    {
      name: "nb_activity", title: "任务动态", note: "评论与变更历史",
      columns: [
        ["id", "VARCHAR(64)", "主键"],
        ["task_id", "VARCHAR(48)", "任务"],
        ["author", "VARCHAR(64)", "操作人"],
        ["text", "VARCHAR(500)", "内容"],
        ["created_at", "DATETIME", "时间"],
      ],
    },
    {
      name: "nb_meta", title: "同步信息", note: "schema 版本与最近同步时间",
      columns: [["k", "VARCHAR(40)", "键"], ["v", "TEXT", "值"]],
    },
    {
      name: "nb_v_task_overview", title: "任务总览（视图）", note: "已 join 项目/阶段，带逾期与完成标记",
      columns: [
        ["code", "VARCHAR(32)", "任务编号"],
        ["project", "VARCHAR(160)", "项目名"],
        ["stage", "VARCHAR(80)", "阶段名"],
        ["is_overdue", "TINYINT", "1 = 已逾期"],
        ["is_done", "TINYINT", "1 = 已完成"],
      ],
    },
  ];
}

const CREATE_TABLES = [
  `CREATE TABLE IF NOT EXISTS \`nb_project\` (
  \`id\` VARCHAR(48) NOT NULL COMMENT '项目 id',
  \`name\` VARCHAR(160) NOT NULL COMMENT '项目名',
  \`description\` TEXT COMMENT '描述',
  \`owner\` VARCHAR(64) DEFAULT NULL COMMENT '负责人',
  \`accent\` VARCHAR(16) DEFAULT NULL COMMENT '主题色',
  \`created_at\` DATETIME DEFAULT NULL COMMENT '创建时间',
  \`archived\` TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否归档',
  PRIMARY KEY (\`id\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='项目'`,

  `CREATE TABLE IF NOT EXISTS \`nb_column\` (
  \`id\` VARCHAR(48) NOT NULL COMMENT '列 id',
  \`project_id\` VARCHAR(48) NOT NULL COMMENT '所属项目',
  \`name\` VARCHAR(80) NOT NULL COMMENT '列名',
  \`position\` INT NOT NULL DEFAULT 0 COMMENT '排序',
  \`wip_limit\` INT NOT NULL DEFAULT 0 COMMENT '在制品上限，0 为不限',
  PRIMARY KEY (\`id\`),
  KEY \`idx_column_project\` (\`project_id\`, \`position\`),
  CONSTRAINT \`fk_column_project\` FOREIGN KEY (\`project_id\`) REFERENCES \`nb_project\` (\`id\`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='看板阶段列'`,

  `CREATE TABLE IF NOT EXISTS \`nb_task\` (
  \`id\` VARCHAR(48) NOT NULL COMMENT '任务 id',
  \`code\` VARCHAR(32) DEFAULT NULL COMMENT '任务编号',
  \`project_id\` VARCHAR(48) NOT NULL COMMENT '所属项目',
  \`column_id\` VARCHAR(48) NOT NULL COMMENT '所处阶段',
  \`title\` VARCHAR(255) NOT NULL COMMENT '标题',
  \`description\` TEXT COMMENT '描述',
  \`priority\` VARCHAR(16) NOT NULL DEFAULT 'medium' COMMENT '优先级',
  \`assignee\` VARCHAR(64) DEFAULT NULL COMMENT '负责人',
  \`due_date\` DATE DEFAULT NULL COMMENT '截止日',
  \`estimate\` DECIMAL(6,2) NOT NULL DEFAULT 0 COMMENT '预估工时',
  \`progress\` TINYINT NOT NULL DEFAULT 0 COMMENT '子任务完成百分比',
  \`created_at\` DATETIME DEFAULT NULL COMMENT '创建时间',
  \`completed_at\` DATETIME DEFAULT NULL COMMENT '完成时间',
  \`updated_at\` DATETIME DEFAULT NULL COMMENT '更新时间',
  \`archived\` TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否归档',
  PRIMARY KEY (\`id\`),
  KEY \`idx_task_project\` (\`project_id\`, \`column_id\`),
  KEY \`idx_task_assignee\` (\`assignee\`),
  KEY \`idx_task_completed\` (\`completed_at\`),
  CONSTRAINT \`fk_task_project\` FOREIGN KEY (\`project_id\`) REFERENCES \`nb_project\` (\`id\`) ON DELETE CASCADE,
  CONSTRAINT \`fk_task_column\` FOREIGN KEY (\`column_id\`) REFERENCES \`nb_column\` (\`id\`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='任务'`,

  `CREATE TABLE IF NOT EXISTS \`nb_task_tag\` (
  \`task_id\` VARCHAR(48) NOT NULL COMMENT '任务',
  \`tag\` VARCHAR(40) NOT NULL COMMENT '标签',
  PRIMARY KEY (\`task_id\`, \`tag\`),
  CONSTRAINT \`fk_tag_task\` FOREIGN KEY (\`task_id\`) REFERENCES \`nb_task\` (\`id\`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='任务标签'`,

  `CREATE TABLE IF NOT EXISTS \`nb_task_dependency\` (
  \`task_id\` VARCHAR(48) NOT NULL COMMENT '任务',
  \`depends_on\` VARCHAR(48) NOT NULL COMMENT '前置任务',
  PRIMARY KEY (\`task_id\`, \`depends_on\`),
  CONSTRAINT \`fk_dep_task\` FOREIGN KEY (\`task_id\`) REFERENCES \`nb_task\` (\`id\`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='任务依赖'`,

  `CREATE TABLE IF NOT EXISTS \`nb_worklog\` (
  \`id\` VARCHAR(48) NOT NULL COMMENT '工时 id',
  \`task_id\` VARCHAR(48) NOT NULL COMMENT '任务',
  \`seconds\` INT NOT NULL DEFAULT 0 COMMENT '时长（秒）',
  \`note\` VARCHAR(120) DEFAULT NULL COMMENT '说明',
  \`author\` VARCHAR(64) DEFAULT NULL COMMENT '记录人',
  \`logged_at\` DATETIME DEFAULT NULL COMMENT '记录时间',
  PRIMARY KEY (\`id\`),
  KEY \`idx_worklog_task\` (\`task_id\`),
  CONSTRAINT \`fk_worklog_task\` FOREIGN KEY (\`task_id\`) REFERENCES \`nb_task\` (\`id\`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='工时记录'`,

  `CREATE TABLE IF NOT EXISTS \`nb_activity\` (
  \`id\` VARCHAR(64) NOT NULL COMMENT '动态 id',
  \`task_id\` VARCHAR(48) NOT NULL COMMENT '任务',
  \`author\` VARCHAR(64) DEFAULT NULL COMMENT '操作人',
  \`text\` VARCHAR(500) DEFAULT NULL COMMENT '内容',
  \`created_at\` DATETIME DEFAULT NULL COMMENT '时间',
  PRIMARY KEY (\`id\`),
  KEY \`idx_activity_task\` (\`task_id\`, \`created_at\`),
  CONSTRAINT \`fk_activity_task\` FOREIGN KEY (\`task_id\`) REFERENCES \`nb_task\` (\`id\`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='任务动态'`,

  `CREATE TABLE IF NOT EXISTS \`nb_meta\` (
  \`k\` VARCHAR(40) NOT NULL COMMENT '键',
  \`v\` TEXT COMMENT '值',
  PRIMARY KEY (\`k\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='同步信息'`,
];

const CREATE_VIEW = `CREATE OR REPLACE VIEW \`nb_v_task_overview\` AS
SELECT
  t.\`code\` AS \`code\`,
  p.\`name\` AS \`project\`,
  c.\`name\` AS \`stage\`,
  t.\`title\` AS \`title\`,
  t.\`priority\` AS \`priority\`,
  t.\`assignee\` AS \`assignee\`,
  t.\`due_date\` AS \`due_date\`,
  t.\`estimate\` AS \`estimate\`,
  t.\`created_at\` AS \`created_at\`,
  t.\`completed_at\` AS \`completed_at\`,
  CASE WHEN t.\`completed_at\` IS NULL
        AND t.\`due_date\` IS NOT NULL
        AND t.\`due_date\` < CURDATE() THEN 1 ELSE 0 END AS \`is_overdue\`,
  CASE WHEN t.\`completed_at\` IS NULL THEN 0 ELSE 1 END AS \`is_done\`
FROM \`nb_task\` t
JOIN \`nb_project\` p ON p.\`id\` = t.\`project_id\`
JOIN \`nb_column\` c ON c.\`id\` = t.\`column_id\`
WHERE t.\`archived\` = 0`;

/** 建库 + 建表 + 建视图。database 已经过校验，这里直接用 */
export function buildSchemaStatements(database = DEFAULT_DATABASE, { createDatabase = true } = {}) {
  const db = quoteIdent(database);
  const out = [];
  if (createDatabase) {
    out.push({
      group: "database",
      label: `创建数据库 ${database}`,
      sql: `CREATE DATABASE IF NOT EXISTS ${db} DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
    });
  }
  out.push({ group: "database", label: `切换到 ${database}`, sql: `USE ${db}` });
  for (const ddl of CREATE_TABLES) {
    const name = /CREATE TABLE IF NOT EXISTS `([^`]+)`/.exec(ddl)?.[1] || "表";
    out.push({ group: "table", label: `建表 ${name}`, sql: ddl });
  }
  out.push({ group: "view", label: "建视图 nb_v_task_overview", sql: CREATE_VIEW });
  return out;
}

function chunk(list, size) {
  const out = [];
  for (let i = 0; i < list.length; i += size) out.push(list.slice(i, i + size));
  return out;
}

/** 多行 INSERT / UPSERT。primary 里的列不进 ON DUPLICATE KEY UPDATE */
function insertMany(table, columns, rows, { primary = ["id"], ignore = false } = {}) {
  if (!rows.length) return [];
  const head = `INSERT ${ignore ? "IGNORE " : ""}INTO ${quoteIdent(table)} (${columns.map(quoteIdent).join(", ")}) VALUES\n`;
  const updateCols = columns.filter((c) => !primary.includes(c));
  const tail = updateCols.length && !ignore
    ? `\nON DUPLICATE KEY UPDATE ${updateCols.map((c) => `${quoteIdent(c)} = VALUES(${quoteIdent(c)})`).join(", ")}`
    : "";
  return chunk(rows, 50).map((part) => `${head}${part.map((r) => `  (${r.map(sqlValue).join(", ")})`).join(",\n")}${tail}`);
}

function progressOf(task) {
  const subs = Array.isArray(task.subtasks) ? task.subtasks : [];
  if (!subs.length) return task.completedAt ? 100 : 0;
  return Math.round((subs.filter((s) => s && s.done).length / subs.length) * 100);
}

/**
 * 把快照写成语句序列。
 * 顺序按外键来：项目 → 阶段 → 任务 → 标签/依赖/工时/动态。
 * 重复执行是安全的（ON DUPLICATE KEY UPDATE），不会翻倍。
 */
export function buildSeedStatements(snapshot, { database = DEFAULT_DATABASE } = {}) {
  const data = snapshot && typeof snapshot === "object" ? snapshot : {};
  const projects = Array.isArray(data.projects) ? data.projects : [];
  const columns = Array.isArray(data.columns) ? data.columns : [];
  const tasks = Array.isArray(data.tasks) ? data.tasks : [];
  const worklogs = Array.isArray(data.worklogs) ? data.worklogs : [];
  const out = [];

  const projectRows = projects.map((p) => [
    p.id, p.name ?? "", p.description ?? null, p.owner ?? null, p.color ?? null,
    fmtDateTime(p.createdAt), p.archived ? 1 : 0,
  ]);
  for (const sql of insertMany("nb_project",
    ["id", "name", "description", "owner", "accent", "created_at", "archived"], projectRows)) {
    out.push({ group: "seed", label: `写入项目 ${projectRows.length} 行`, sql });
  }

  const columnRows = columns.map((c) => [
    c.id, c.projectId, c.name ?? "", Number(c.order) || 0, Number(c.wip) || 0,
  ]);
  for (const sql of insertMany("nb_column",
    ["id", "project_id", "name", "position", "wip_limit"], columnRows)) {
    out.push({ group: "seed", label: `写入阶段 ${columnRows.length} 行`, sql });
  }

  const taskRows = tasks.map((t) => [
    t.id, t.code ?? null, t.projectId, t.columnId, t.title ?? "", t.desc ?? null,
    t.priority || "medium", t.assignee || null, fmtDate(t.due), Number(t.estimate) || 0,
    progressOf(t), fmtDateTime(t.createdAt), fmtDateTime(t.completedAt),
    fmtDateTime(t.updatedAt || t.createdAt), t.archived ? 1 : 0,
  ]);
  for (const sql of insertMany("nb_task",
    ["id", "code", "project_id", "column_id", "title", "description", "priority", "assignee",
      "due_date", "estimate", "progress", "created_at", "completed_at", "updated_at", "archived"], taskRows)) {
    out.push({ group: "seed", label: `写入任务 ${taskRows.length} 行`, sql });
  }

  // 标签与依赖先按本次范围清空再写：否则看板上删掉的标签会永远留在库里
  const ids = tasks.map((t) => t.id).filter(Boolean);
  for (const part of chunk(ids, 200)) {
    const list = part.map(sqlString).join(", ");
    out.push({ group: "seed", label: `清理标签 ${part.length} 个任务的旧记录`, sql: `DELETE FROM \`nb_task_tag\` WHERE \`task_id\` IN (${list})` });
    out.push({ group: "seed", label: `清理依赖 ${part.length} 个任务的旧记录`, sql: `DELETE FROM \`nb_task_dependency\` WHERE \`task_id\` IN (${list})` });
  }

  const tagRows = [];
  const depRows = [];
  for (const t of tasks) {
    for (const tag of Array.isArray(t.tags) ? t.tags : []) {
      if (tag) tagRows.push([t.id, String(tag).slice(0, 40)]);
    }
    for (const dep of Array.isArray(t.blockedBy) ? t.blockedBy : []) {
      if (dep) depRows.push([t.id, dep]);
    }
  }
  for (const sql of insertMany("nb_task_tag", ["task_id", "tag"], tagRows, { primary: ["task_id", "tag"], ignore: true })) {
    out.push({ group: "seed", label: `写入标签 ${tagRows.length} 行`, sql });
  }
  for (const sql of insertMany("nb_task_dependency", ["task_id", "depends_on"], depRows, { primary: ["task_id", "depends_on"], ignore: true })) {
    out.push({ group: "seed", label: `写入依赖 ${depRows.length} 行`, sql });
  }

  const workRows = worklogs
    .filter((w) => w && w.taskId && ids.includes(w.taskId))
    .map((w) => [w.id || `wl_${w.taskId}_${w.at || 0}`, w.taskId, Number(w.seconds) || 0, w.note || null, w.user || null, fmtDateTime(w.at)]);
  for (const sql of insertMany("nb_worklog", ["id", "task_id", "seconds", "note", "author", "logged_at"], workRows)) {
    out.push({ group: "seed", label: `写入工时 ${workRows.length} 行`, sql });
  }

  const activityRows = [];
  for (const t of tasks) {
    const entries = Array.isArray(t.activity) ? t.activity : [];
    entries.forEach((a, i) => {
      if (!a || !a.text) return;
      activityRows.push([`${t.id}_a${i}`, t.id, a.author || null, String(a.text).slice(0, 500), fmtDateTime(a.at)]);
    });
  }
  for (const sql of insertMany("nb_activity", ["id", "task_id", "author", "text", "created_at"], activityRows)) {
    out.push({ group: "seed", label: `写入动态 ${activityRows.length} 行`, sql });
  }

  const now = fmtDateTime(Date.now());
  out.push({
    group: "meta",
    label: "写入 schema 版本与同步时间",
    sql: `INSERT INTO \`nb_meta\` (\`k\`, \`v\`) VALUES
  ('schema_version', ${sqlString(String(SCHEMA_VERSION))}),
  ('source', 'NexusBoard'),
  ('synced_at', ${sqlString(now)})
ON DUPLICATE KEY UPDATE \`v\` = VALUES(\`v\`)`,
  });

  return out;
}

/**
 * 一键建库建表的完整计划。
 * seed 传快照时顺带写入数据；不传就只建结构。
 */
export function buildBootstrapStatements({ database = DEFAULT_DATABASE, createDatabase = true, createTables = true, seed = null } = {}) {
  if (!isValidIdentifier(database)) {
    throw new Error("数据库名不合法：只允许字母、数字、下划线，且不能以数字开头");
  }
  const statements = [];
  // createTables=false 时只保留建库与 USE：有些人只要一个空库，不想带 8 张表
  const schema = buildSchemaStatements(database, { createDatabase });
  statements.push(...(createTables ? schema : schema.filter((s) => s.group === "database")));
  if (createTables && seed) statements.push(...buildSeedStatements(seed, { database }));
  const taskCount = createTables && seed && Array.isArray(seed.tasks) ? seed.tasks.length : 0;
  return finish(statements, database, { tables: createTables ? CREATE_TABLES.length + 1 : 0, rows: taskCount });
}

function finish(statements, database, extra) {
  return {
    database,
    statements,
    preview: statements.map((s) => `${s.sql};`).join("\n\n"),
    summary: {
      tables: extra.tables,
      tasks: extra.rows,
      statements: statements.length,
      groups: [...new Set(statements.map((s) => s.group))],
    },
  };
}
