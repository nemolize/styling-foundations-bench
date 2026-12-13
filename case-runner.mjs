import path from "node:path";
import { chromium } from "playwright";
import { CASES } from "./tests/cases.mjs";
import { codegen, prepare, serve, typecheck, viteBuild, ROOT } from "./lib.mjs";

export async function runCase({ id, sourceDir, workDir, caseId }) {
  const c = CASES[caseId];
  const dir = prepare(workDir, { approachDir: sourceDir, fixture: c.fixture });
  const failures = [];
  const cg = await codegen(dir, id);
  if (cg.exit !== 0) return { pass: false, stage: "codegen", failures: [cg.out.slice(-400)] };
  const tc = await typecheck(dir);
  if (tc.exit !== 0 && c.typecheck) return { pass: false, stage: "typecheck", failures: [tc.out.slice(0, 600)] };
  const build = await viteBuild(dir, { BENCH_MODE: "app" });
  if (build.exit !== 0) return { pass: false, stage: "build", failures: [build.out.slice(-600)] };
  const server = await serve(path.join(dir, "dist-app"));
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    await page.goto(`${server.url}/bench/index.html`);
    await page.waitForTimeout(300);
    failures.push(...(await c.assert(page)), ...errors.map((e) => `page error: ${e}`));
  } finally {
    await browser.close();
    server.close();
  }
  return { pass: failures.length === 0, stage: failures.length ? "assert" : "ok", failures };
}
