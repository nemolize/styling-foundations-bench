// Override order: a caller overrides one Button's background, with the caller's style loaded after and before the component's.
// A run passes iff the overridden Button shows the override colour and the other Button keeps its own.
// Usage: node override-order.mjs [--out results/override-order.json]
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { chromium } from "playwright";
import { rgbOf } from "./tests/cases.mjs";
import { APPROACHES, ROOT, approachDir, assertNode, codegen, prepare, serve, viteBuild } from "./lib.mjs";
import { applyOp } from "./solve.mjs";
import { OVERRIDE_HEX, OVERRIDE_WAYS } from "./tests/override-ways.mjs";

assertNode();
const out = process.argv.includes("--out") ? process.argv[process.argv.indexOf("--out") + 1] : path.join(ROOT, "results/override-order.json");
const OVERRIDE = "rgb(220, 38, 38)";
const INTENTS = ["primary", "danger"];

// Not through "@approach": its index loads the component first, whatever order the consumer's two import lines have.
function writeConsumer(dir, way, intent, order) {
  const lines = ['import { Button } from "./button";'];
  if (way.styleImport) lines[order === "before" ? "unshift" : "push"](way.styleImport);
  fs.writeFileSync(path.join(dir, "src/consumer-order.tsx"), `${lines.join("\n")}
${way.setup?.(intent) ?? ""}
export default function ConsumerOrder() {
  return (
    <>
      <Button intent="${intent}" data-testid="override" ${way.prop(intent)}>Override</Button>
      <Button intent="${intent}" data-testid="plain">Plain</Button>
    </>
  );
}
`);
  const globals = fs.readFileSync(path.join(dir, "src/index.ts"), "utf8").split("\n").filter((l) => /^import "\.\/.*";$/.test(l));
  fs.writeFileSync(path.join(dir, "bench/fixture-case.tsx"), `${globals.map((l) => l.replace('"./', '"../src/')).join("\n")}
export { default } from "../src/consumer-order";
`);
}

const rulePositions = (page) =>
  page.evaluate((hex) => {
    const carriesOverride = new RegExp(`${hex}|rgb\\(220, 38, 38\\)`, "i");
    const el = document.querySelector('[data-testid="override"]');
    let index = 0, caller = -1, component = -1;
    const walk = (rules) => {
      for (const rule of rules) {
        if (rule.cssRules && !rule.selectorText) { walk(rule.cssRules); continue; }
        if (!rule.selectorText) continue;
        index++;
        if (!el.matches(rule.selectorText)) continue;
        if (carriesOverride.test(rule.cssText)) caller = index;
        else if (rule.style.background || rule.style.backgroundColor) component = index;
      }
    };
    for (const sheet of document.styleSheets) walk(sheet.cssRules);
    return { caller, component };
  }, OVERRIDE_HEX);

async function measure(approach, way, intent, order, browser) {
  const work = path.join(ROOT, ".work/override", `${approach.id}-${way.id}-${intent}-${order}`);
  const dir = prepare(work, { approachDir: approachDir(approach.id) });
  for (const op of way.files?.(intent) ?? []) applyOp(dir, op, `${approach.id}/${way.id}`);
  writeConsumer(dir, way, intent, order);
  const cg = await codegen(dir, approach.id);
  if (cg.exit !== 0) throw new Error(`${approach.id}/${way.id}: codegen failed\n${cg.out}`);
  const build = await viteBuild(dir, { BENCH_MODE: "app" });
  if (build.exit !== 0) throw new Error(`${approach.id}/${way.id}: build failed\n${build.out}`);
  const server = await serve(path.join(dir, "dist-app"));
  const page = await browser.newPage();
  try {
    const errors = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    await page.goto(`${server.url}/bench/index.html`);
    await page.waitForSelector('[data-testid="plain"]');
    await page.waitForTimeout(600); // longer than any colour transition
    if (errors.length) throw new Error(`${approach.id}/${way.id}: page error: ${errors[0]}`);
    return {
      got: await rgbOf(page, '[data-testid="override"]'),
      plain: await rgbOf(page, '[data-testid="plain"]'),
      positions: await rulePositions(page),
    };
  } finally {
    await page.close();
    server.close();
  }
}

const browser = await chromium.launch();
const rows = [];
try {
  for (const approach of APPROACHES) {
    for (const way of OVERRIDE_WAYS[approach.id]) {
      for (const intent of INTENTS) {
        for (const order of way.styleImport ? ["after", "before"] : [null]) {
          const { got, plain, positions } = await measure(approach, way, intent, order, browser);
          const where = `${approach.id}/${way.id}/${intent}/${order ?? "no stylesheet"}`;
          if (way.styleImport) {
            if (positions.caller < 0 || positions.component < 0) throw new Error(`${where}: could not find both CSS rules (${JSON.stringify(positions)})`);
            if (positions.caller > positions.component !== (order === "after")) throw new Error(`${where}: the CSS order did not follow the import order (${JSON.stringify(positions)})`);
          }
          const plainKept = plain !== OVERRIDE;
          rows.push({ approach: approach.id, way: way.id, label: way.label, contrast: Boolean(way.contrast), intent, order, pass: got === OVERRIDE && plainKept, got, plain });
          console.log(where, got === OVERRIDE && plainKept ? "pass" : `FAIL (${got})`);
        }
      }
    }
  }
} finally {
  await browser.close();
}
const colours = new Map();
for (const r of rows) {
  const key = `${r.approach}|${r.intent}`;
  if (colours.has(key) && colours.get(key) !== r.plain) throw new Error(`${key}: the other Button changed between runs (${colours.get(key)} / ${r.plain})`);
  colours.set(key, r.plain);
}
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, JSON.stringify({ node: process.version, date: new Date().toISOString().slice(0, 10), os: `${os.type()} ${os.release()} ${os.arch()}`, chromium: browser.version(), rows }, null, 2) + "\n");
