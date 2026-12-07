/**
 * 变更记录脚手架
 *
 * 用法：node scripts/new-change.mjs "变更标题" [--channel=normal|major]
 * 产出：docs/changes/CHG-<日期>-<序号>-<标题>.md（按 TEMPLATE.md 生成）
 *
 * 为什么需要它：流程只有在「开始动手的前十秒」足够省事时才会被遵守。
 * 这条命令把「建文件、编编号、抄四节标题」变成一次回车。
 */
import { readFileSync, writeFileSync, readdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DIR = join(ROOT, "docs", "changes");
const TEMPLATE = join(DIR, "TEMPLATE.md");
const CHANNELS = ["normal", "major"];

function usage(message) {
  if (message) console.error(`错误：${message}\n`);
  console.error('用法：node scripts/new-change.mjs "变更标题" [--channel=normal|major]');
  process.exit(1);
}

const argv = process.argv.slice(2);
const flags = argv.filter((a) => a.startsWith("--"));
const words = argv.filter((a) => !a.startsWith("--"));
const title = words.join(" ").trim();
if (!title) usage("缺少变更标题");

const channelFlag = flags.find((f) => f.startsWith("--channel="));
const channel = channelFlag ? channelFlag.split("=")[1] : "normal";
if (channel === "trivial") usage("trivial 通道不生成记录，在 commit message 里写清原因即可（见 docs/PROCESS.md 第二节）");
if (!CHANNELS.includes(channel)) usage(`通道只能是 ${CHANNELS.join(" / ")}`);

if (!existsSync(TEMPLATE)) usage("缺少 docs/changes/TEMPLATE.md");

const now = new Date();
const pad = (n) => String(n).padStart(2, "0");
const day = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}`;
const isoDay = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;

// 同日序号递增：CHG-20261130-01、-02……
const used = readdirSync(DIR)
  .map((f) => f.match(/^CHG-(\d{8})-(\d{2})/))
  .filter((m) => m && m[1] === day)
  .map((m) => Number(m[2]));
const seq = pad((used.length ? Math.max(...used) : 0) + 1);
const id = `CHG-${day}-${seq}`;

const safeTitle = title.replace(/[\\/:*?"<>|]/g, "-").replace(/\s+/g, " ");
const file = join(DIR, `${id}-${safeTitle}.md`);

const body = readFileSync(TEMPLATE, "utf8")
  .replace(/CHG-YYYYMMDD-NN/g, id)
  .replace(/· 变更标题/, `· ${title}`)
  .replace(/YYYY-MM-DD/g, isoDay)
  .replace(/通道：normal/, `通道：${channel}`);

writeFileSync(file, body, "utf8");
console.log(`已创建 ${file.replace(ROOT + "\\", "").replace(ROOT + "/", "")}`);
console.log("接下来：先填「为什么」，再填「改什么」的步骤表（每步对应一条 AC），然后才开始改代码。");
