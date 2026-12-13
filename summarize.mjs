// Turns results/*.json(l) into results/tables.md (the tables the article quotes verbatim) and results/meta.json (the environment line).
// Usage: node summarize.mjs
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { APPROACHES, ROOT, median } from "./lib.mjs";

const R = (f) => path.join(ROOT, "results", f);
const readJson = (f) => JSON.parse(fs.readFileSync(R(f), "utf8"));
const readJsonl = (f) => fs.readFileSync(R(f), "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
const label = Object.fromEntries(APPROACHES.map((a) => [a.id, a.label]));
const order = APPROACHES.map((a) => a.id);
const kb = (n) => (n / 1000).toFixed(1);
const table = (head, rows) => [`| ${head.join(" | ")} |`, `| ${head.map(() => "---").join(" | ")} |`, ...rows.map((r) => `| ${r.join(" | ")} |`)].join("\n");
const out = [];
const section = (title, body) => out.push(`### ${title}\n\n${body}\n`);

const size = readJson("size.json").rows;
const sz = (id, v) => size.find((r) => r.approach === id && r.variant === v);
section("size", table(
  ["アプローチ", "JS(minify + gzip)", "CSS(minify + gzip)", "合計(gzip)", "合計(minify のみ)", "土台を除いた合計(gzip)"],
  order.map((id) => {
    const f = sz(id, "full"), o = sz(id, "own");
    return [label[id], `${kb(f.js.gzip)} kB`, `${kb(f.css.gzip)} kB`, `${kb(f.js.gzip + f.css.gzip)} kB`, `${kb(f.js.raw + f.css.raw)} kB`, `${kb(o.js.gzip + o.css.gzip)} kB`];
  }),
));

const spread = (xs) => `${Math.round(Math.min(...xs))}–${Math.round(Math.max(...xs))}`;
if (fs.existsSync(R("build.jsonl"))) {
  const build = readJsonl("build.jsonl");
  const cell = (id, mode) => build.filter((r) => r.approach === id && r.mode === mode).map((r) => r.ms);
  section("build", table(
    ["アプローチ", "コールドビルド(中央値、ms)", "コールドの範囲(ms)", "ウォームビルド(中央値、ms)", "ウォームの範囲(ms)"],
    order.map((id) => [label[id], String(Math.round(median(cell(id, "cold")))), spread(cell(id, "cold")), String(Math.round(median(cell(id, "warm")))), spread(cell(id, "warm"))]),
  ));
}

const COMPONENTS = [["button", "Button"], ["dialog", "Dialog"], ["select", "Select"], ["tabs", "Tabs"]];
if (fs.existsSync(R("mount.jsonl"))) {
  const mount = readJsonl("mount.jsonl");
  const cell = (id, c, key) => mount.filter((r) => r.approach === id && r.component === c).map((r) => r[key]);
  section("mount", table(
    ["アプローチ", ...COMPONENTS.map(([, n]) => `${n} ×1000(中央値、ms)`)],
    order.map((id) => [label[id], ...COMPONENTS.map(([c]) => median(cell(id, c, "paintMs")).toFixed(0))]),
  ));
  section("mount-spread", table(
    ["アプローチ", ...COMPONENTS.map(([, n]) => `${n} の範囲(ms)`)],
    order.map((id) => [label[id], ...COMPONENTS.map(([c]) => spread(cell(id, c, "paintMs")))]),
  ));
  section("mount-nodes", table(
    ["アプローチ", ...COMPONENTS.map(([, n]) => `${n} ×1000 の DOM ノード数`)],
    order.map((id) => [label[id], ...COMPONENTS.map(([c]) => String(mount.find((r) => r.approach === id && r.component === c).nodes))]),
  ));
}

const CASE_LABEL = [["token", "トークン変更"], ["override", "インスタンス上書き"], ["dark", "ダークモード"], ["variant", "新バリアント"], ["nested", "入れ子の部品"]];
const flex = readJson("flexibility.json").rows;
section("flexibility", table(
  ["アプローチ", ...CASE_LABEL.map(([, n]) => n), "差分の合計(行)"],
  order.map((id) => {
    const rows = CASE_LABEL.map(([c]) => flex.find((r) => r.approach === id && r.case === c));
    return [label[id], ...rows.map((r) => `${r.pass ? "合格" : "不合格"} ${r.lines} 行 / ${r.files} ファイル`), String(rows.reduce((n, r) => n + r.lines, 0))];
  }),
));

const variants = readJson("variants.json").rows;
section("variants", table(
  ["アプローチ", "size", "intent", "state", "組み合わせ", "型がスタイル定義に追従"],
  order.map((id) => {
    const v = variants.find((r) => r.approach === id);
    return [label[id], String(v.axisCounts.size), String(v.axisCounts.intent), String(v.axisCounts.state), String(v.combinations), v.typeFollowsStyles ? "はい" : "いいえ"];
  }),
));

const TASKS = [["variant", "バリアント追加"], ["badge", "コンポーネント追加"], ["token", "トークン変更"]];
const total = (r) => r.inputTokens + r.cacheCreationTokens + r.cacheReadTokens + r.outputTokens;
const range = (xs) => `${Math.min(...xs).toLocaleString("en-US")}–${Math.max(...xs).toLocaleString("en-US")}`;
function agentTables(file, id_, who) {
  if (!fs.existsSync(R(file))) return;
  const ai = readJsonl(file).filter((r) => !r.infra);
  const rowsOf = (id, t) => ai.filter((r) => r.approach === id && r.task === t);
  section(`${id_}-pass`, table(
    ["アプローチ", ...TASKS.map(([, n]) => `${n}(${who}合格 / 回数)`)],
    order.map((id) => [label[id], ...TASKS.map(([t]) => `${rowsOf(id, t).filter((r) => r.pass).length} / ${rowsOf(id, t).length}`)]),
  ));
  section(`${id_}-tokens-range`, table(
    ["アプローチ", ...TASKS.map(([, n]) => `${n}(${who}総トークンの範囲)`)],
    order.map((id) => [label[id], ...TASKS.map(([t]) => range(rowsOf(id, t).map(total)))]),
  ));
  section(`${id_}-tokens`, table(
    ["アプローチ", ...TASKS.map(([, n]) => `${n}(${who}1 回あたりの総トークン、中央値)`), `${who}出力トークン(全タスクの中央値)`],
    order.map((id) => [label[id], ...TASKS.map(([t]) => Math.round(median(rowsOf(id, t).map(total))).toLocaleString("en-US")), Math.round(median(ai.filter((r) => r.approach === id).map((r) => r.outputTokens))).toLocaleString("en-US")]),
  ));
}
agentTables("ai.jsonl", "ai", "");
agentTables("ai-haiku.jsonl", "ai-haiku", "Haiku、");

const overrides = readJson("override-order.json").rows;
const verdict = (rows) => {
  if (rows.every((r) => r.pass)) return "効く";
  if (rows.every((r) => !r.pass)) return "効かない";
  throw new Error(`${rows[0].approach}/${rows[0].way}: the two intents disagree, which the override tables cannot show`);
};
const ways = [...new Map(overrides.map((r) => [`${r.approach}|${r.way}`, r])).values()].sort((a, b) => order.indexOf(a.approach) - order.indexOf(b.approach));
const cells = (w, o) => overrides.filter((r) => r.approach === w.approach && r.way === w.way && r.order === o);
const kind = (w) => (w.contrast ? "比較用" : "普通");
section("override-no-stylesheet", table(
  ["アプローチ", "上書きの書き方", "区分", "上書きが効くか"],
  ways.filter((w) => w.order === null).map((w) => [label[w.approach], w.label, kind(w), verdict(cells(w, null))]),
));
section("override-order", table(
  ["アプローチ", "上書きの書き方", "区分", "利用側の CSS が部品より後", "利用側の CSS が部品より先"],
  ways.filter((w) => w.order !== null).map((w) => [label[w.approach], w.label, kind(w), verdict(cells(w, "after")), verdict(cells(w, "before"))]),
));

const merge = readJson("merge-size.json").rows;
section("merge-size", table(
  ["アプローチ", "範囲", "JS(`tailwind-merge` あり、gzip)", "JS(`clsx` のみ、gzip)", "差"],
  merge.map((r) => [label[r.approach], r.variant === "full" ? "土台込み" : "土台を除く", `${kb(r.merge.js.gzip)} kB`, `${kb(r.clsx.js.gzip)} kB`, `${kb(r.merge.js.gzip - r.clsx.js.gzip)} kB`]),
));

fs.writeFileSync(R("tables.md"), out.join("\n"));

const idle = [...(fs.existsSync(R("build.jsonl")) ? readJsonl("build.jsonl") : []), ...(fs.existsSync(R("mount.jsonl")) ? readJsonl("mount.jsonl") : [])].map((r) => r.idleBefore);
const mountRows = fs.existsSync(R("mount.jsonl")) ? readJsonl("mount.jsonl") : [];
const aiRows = fs.existsSync(R("ai.jsonl")) ? readJsonl("ai.jsonl") : [];
const nodes = [...new Set([...mountRows, ...(fs.existsSync(R("build.jsonl")) ? readJsonl("build.jsonl") : [])].map((r) => r.node))];
if (nodes.length !== 1) throw new Error(`the speed runs recorded ${nodes.length} Node versions: ${nodes.join(", ")}`);
const idleBeforeEachRun = idle.length ? { min: Math.min(...idle), median: median(idle), runs: idle.length } : null;
// The machine fields describe the speed runs, and summarize may be run again after an OS update.
const prev = fs.existsSync(R("meta.json")) ? readJson("meta.json") : null;
const speedRunsUnchanged = prev && JSON.stringify(prev.idleBeforeEachRun) === JSON.stringify(idleBeforeEachRun);
const machine = speedRunsUnchanged
  ? { os: prev.os, cpu: prev.cpu, memoryGB: prev.memoryGB }
  : { os: `${os.type()} ${os.release()} ${os.arch()}`, cpu: `${os.cpus()[0].model}, ${os.cpus().length} cores`, memoryGB: Math.round(os.totalmem() / 2 ** 30) };
const agentMeta = (rows) => {
  const setups = new Set(rows.map((r) => `${r.model} on ${r.cli}`));
  if (setups.size > 1) throw new Error(`the agent runs mix ${[...setups].join(" and ")}`);
  return rows[0] ? { model: rows[0].model, cli: rows[0].cli, ...(rows[0].date ? { date: rows[0].date } : {}), runs: rows.length, infraErrors: rows.filter((r) => r.infra).length } : null;
};
const followUp = (file) => {
  const { node, date, os: ran } = readJson(file);
  return { node, date, os: ran };
};
fs.writeFileSync(R("meta.json"), JSON.stringify({
  node: nodes[0],
  chromium: mountRows[0]?.chromium ?? null,
  ...machine,
  idleBeforeEachRun,
  agent: agentMeta(aiRows),
  agentHaiku: fs.existsSync(R("ai-haiku.jsonl")) ? agentMeta(readJsonl("ai-haiku.jsonl")) : null,
  overrideOrder: followUp("override-order.json"),
  mergeSize: followUp("merge-size.json"),
}, null, 2) + "\n");
console.log(out.join("\n"));
