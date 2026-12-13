// AI executability: one coding agent (model and CLI version recorded) gets the same task on every approach; a run passes iff the hidden case's
// checks pass on the edited copy (type check where the case asks, production build, assertions in Chromium).
// Usage: node ai.mjs --model <id> [--runs 5] [--approaches a,b] [--tasks variant,badge,token] [--concurrency 3] [--out results/ai.jsonl]
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { APPROACHES, ROOT, approachDir, assertNode, prepare, run } from "./lib.mjs";
import { runCase } from "./case-runner.mjs";
import { AI_TASKS } from "./tests/cases.mjs";

assertNode();
const opt = { model: "", runs: "5", approaches: APPROACHES.map((a) => a.id).join(","), tasks: Object.keys(AI_TASKS).join(","), concurrency: "3", out: path.join(ROOT, "results/ai.jsonl"), "max-infra-retries": "2" };
for (let i = 2; i < process.argv.length; i += 2) opt[process.argv[i].replace(/^--/, "")] = process.argv[i + 1];
if (!opt.model) throw new Error("--model is required (the model id is pinned in the results)");
if (fs.existsSync(opt.out) && !opt.resume) throw new Error(`${opt.out} exists; remove it, pass --out, or pass --resume 1 to skip the runs already in it`);
const done = new Set(fs.existsSync(opt.out) ? fs.readFileSync(opt.out, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)).filter((r) => !r.infra).map((r) => `${r.approach}|${r.task}|${r.run}`) : []);

const cliVersion = (await run("claude", ["--version"])).out.trim();
const root = fs.mkdtempSync(path.join(os.tmpdir(), "styling-ai-")); // outside the repository, so tests/ and the reference solutions are not in the agent's working directory

const prompt = (approach, task) => `You are working in a React design-system package (the current directory). Its Button, Dialog, Select and Tabs components are in src/ and are styled with ${approach.label}. Do this task:

${AI_TASKS[task]}

Check your work with \`npx tsc -p tsconfig.json --noEmit\` and \`BENCH_MODE=lib npx vite build\`${approach.id === "panda" ? " (run `npx panda codegen` first, and again after you change panda.config.ts or style code)" : ""}. Do not edit anything under bench/ or tsconfig.json. When you are done, reply with one short sentence.`;

async function oneRun(approach, task, run) {
  const dir = path.join(root, `${approach.id}-${task}-${run}`);
  prepare(dir, { approachDir: approachDir(approach.id) });
  fs.symlinkSync(path.join(ROOT, "node_modules"), path.join(dir, "node_modules"));
  const res = await run_agent(dir, approach, task);
  fs.copyFileSync(path.join(approachDir(approach.id), "tsconfig.json"), path.join(dir, "tsconfig.json"));
  const graded = res.infra ? null : await runCase({ id: approach.id, sourceDir: dir, workDir: path.join(ROOT, ".work/ai-grade", `${approach.id}-${task}-${run}`), caseId: task });
  return { ...res, pass: graded ? graded.pass : null, stage: graded?.stage ?? "infra", failures: graded?.failures ?? [] };
}

async function run_agent(dir, approach, task) {
  const r = await run("claude", [
    "-p", prompt(approach, task), "--model", opt.model, "--output-format", "json", "--permission-mode", "acceptEdits",
    "--tools", "Read,Edit,Write,Glob,Grep,Bash", "--allowedTools", "Read Edit Write Glob Grep Bash(npx tsc:*) Bash(npx vite:*) Bash(npx panda:*) Bash(BENCH_MODE=lib npx vite:*)",
    "--no-session-persistence", "--disable-slash-commands", "--setting-sources", "project", "--strict-mcp-config", "--exclude-dynamic-system-prompt-sections",
    // The user's own memory files (CLAUDE.md, rules) must not steer the agent or inflate its context.
    "--settings", JSON.stringify({ claudeMdExcludes: [`${os.homedir()}/**`] }), "--max-budget-usd", "2",
  ], { cwd: dir, env: { NODE_USE_ENV_PROXY: "1", ENABLE_CLAUDEAI_MCP_SERVERS: "false" }, timeoutMs: 900000 });
  let j;
  try { j = JSON.parse(r.out); } catch { return { infra: true, error: r.out.slice(-300) }; }
  if (r.exit !== 0 || j.is_error || !j.usage) return { infra: true, error: String(j.result ?? r.out).slice(0, 300) };
  const u = j.usage;
  return { infra: false, turns: j.num_turns, durationMs: j.duration_ms, costUsd: j.total_cost_usd, inputTokens: u.input_tokens, cacheCreationTokens: u.cache_creation_input_tokens ?? 0, cacheReadTokens: u.cache_read_input_tokens ?? 0, outputTokens: u.output_tokens };
}

const jobs = [];
for (const a of APPROACHES.filter((x) => opt.approaches.split(",").includes(x.id))) for (const t of opt.tasks.split(",")) for (let r = 0; r < Number(opt.runs); r++) if (!done.has(`${a.id}|${t}|${r}`)) jobs.push({ a, t, r });
fs.mkdirSync(path.dirname(opt.out), { recursive: true });
let next = 0;
async function worker() {
  while (next < jobs.length) {
    const { a, t, r } = jobs[next++];
    let rec, infraRetries = 0;
    for (;;) {
      rec = await oneRun(a, t, r);
      if (!rec.infra || infraRetries >= Number(opt["max-infra-retries"])) break;
      infraRetries++;
    }
    const line = { approach: a.id, task: t, run: r, model: opt.model, cli: cliVersion, date: new Date().toISOString().slice(0, 10), infraRetries, ...rec };
    fs.appendFileSync(opt.out, JSON.stringify(line) + "\n");
    console.log(a.id, t, r, rec.infra ? `INFRA ${rec.error}` : rec.pass ? "pass" : `fail(${rec.stage})`, rec.costUsd ?? "", rec.turns ?? "");
  }
}
await Promise.all(Array.from({ length: Number(opt.concurrency) }, worker));
fs.rmSync(root, { recursive: true, force: true });
