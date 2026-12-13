// Build time (cold and warm) and mount time (1000 instances per component, in headless Chromium) of every approach.
// Usage: node speed.mjs [--reps 10] [--minidle 0.75] [--approaches a,b] [--only build|mount] [--out-dir results]
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";
import { APPROACHES, ROOT, approachDir, assertNode, clearCaches, codegen, prepare, serve, viteBuild, waitQuiet } from "./lib.mjs";

assertNode();
const opt = { reps: "10", minidle: "0.75", approaches: APPROACHES.map((a) => a.id).join(","), only: "", "out-dir": path.join(ROOT, "results") };
for (let i = 2; i < process.argv.length; i += 2) opt[process.argv[i].replace(/^--/, "")] = process.argv[i + 1];
const reps = Number(opt.reps);
const minIdle = Number(opt.minidle);
const chosen = APPROACHES.filter((a) => opt.approaches.split(",").includes(a.id));
const COMPONENTS = ["button", "dialog", "select", "tabs"];
const N = 1000;

const outFile = (name) => path.join(opt["out-dir"], name);
fs.mkdirSync(opt["out-dir"], { recursive: true });
for (const name of ["build.jsonl", "mount.jsonl"]) if (fs.existsSync(outFile(name)) && (!opt.only || name.startsWith(opt.only))) throw new Error(`${outFile(name)} exists; remove it or pass --out-dir`);
const log = (file, rec) => fs.appendFileSync(outFile(file), JSON.stringify(rec) + "\n");
const rotate = (xs, k) => xs.map((_, i) => xs[(i + k) % xs.length]);

if (opt.only !== "mount") {
  const dirs = Object.fromEntries(chosen.map((a) => [a.id, prepare(path.join(ROOT, ".work/speed", a.id), { approachDir: approachDir(a.id) })]));
  for (let rep = 0; rep < reps; rep++) {
    for (const a of rotate(chosen, rep)) {
      const dir = dirs[a.id];
      clearCaches(dir);
      const idleCold = await waitQuiet(minIdle);
      const t0 = performance.now();
      const cg = await codegen(dir, a.id);
      const cold = await viteBuild(dir, { BENCH_MODE: "lib" });
      const coldMs = performance.now() - t0;
      const idleWarm = await waitQuiet(minIdle);
      const warm = await viteBuild(dir, { BENCH_MODE: "lib" });
      if (cg.exit || cold.exit || warm.exit) throw new Error(`${a.id}: build failed\n${cg.out}${cold.out}${warm.out}`);
      for (const [mode, ms, exit, idle] of [["cold", coldMs, cg.exit || cold.exit, idleCold], ["warm", warm.ms, warm.exit, idleWarm]]) {
        log("build.jsonl", { approach: a.id, mode, rep, ms: Math.round(ms), exit, node: process.version, idleBefore: Number(idle.toFixed(3)) });
      }
      console.log(`build ${a.id} rep ${rep}: cold ${Math.round(coldMs)} ms, warm ${Math.round(warm.ms)} ms`);
    }
  }
}

if (opt.only !== "build") {
  const servers = {};
  for (const a of chosen) {
    const dir = prepare(path.join(ROOT, ".work/speed-app", a.id), { approachDir: approachDir(a.id) });
    const cg = await codegen(dir, a.id);
    const b = await viteBuild(dir, { BENCH_MODE: "app" });
    if (cg.exit || b.exit) throw new Error(`${a.id}: app build failed\n${cg.out}${b.out}`);
    servers[a.id] = await serve(path.join(dir, "dist-app"));
  }
  for (const c of COMPONENTS) {
    for (let rep = 0; rep < reps; rep++) {
      for (const a of rotate(chosen, rep + COMPONENTS.indexOf(c))) {
        const idle = await waitQuiet(minIdle);
        const browser = await chromium.launch();
        try {
          const page = await browser.newPage();
          const errors = [];
          page.on("pageerror", (e) => errors.push(String(e)));
          await page.goto(`${servers[a.id].url}/bench/index.html?view=mount&c=${c}&n=${N}`);
          await page.waitForFunction(() => window.__mount, null, { timeout: 60000 });
          const m = await page.evaluate(() => window.__mount);
          log("mount.jsonl", { approach: a.id, component: c, n: N, rep, renderMs: Number(m.renderMs.toFixed(1)), paintMs: Number(m.paintMs.toFixed(1)), nodes: m.nodes, errors: errors.length, node: process.version, chromium: browser.version(), idleBefore: Number(idle.toFixed(3)) });
          if (errors.length) throw new Error(`${a.id} ${c}: page errors: ${errors[0]}`);
        } finally {
          await browser.close();
        }
      }
    }
    console.log(`mount ${c} done`);
  }
  for (const s of Object.values(servers)) s.close();
}
