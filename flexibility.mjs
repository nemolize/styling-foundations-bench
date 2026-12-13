// Flexibility: the five override cases on every approach. A case must fail on the untouched approach and pass after its reference solution;
// the diff size of the solution (lines added + removed, files touched) is the cost.
// Usage: node flexibility.mjs [--out results/flexibility.json]
import fs from "node:fs";
import path from "node:path";
import { APPROACHES, ROOT, approachDir, assertNode } from "./lib.mjs";
import { runCase } from "./case-runner.mjs";
import { applySolution } from "./solve.mjs";
import { FLEXIBILITY_CASES } from "./tests/cases.mjs";

assertNode();
const out = process.argv.includes("--out") ? process.argv[process.argv.indexOf("--out") + 1] : path.join(ROOT, "results/flexibility.json");
const rows = [];
for (const a of APPROACHES) {
  for (const caseId of FLEXIBILITY_CASES) {
    const work = path.join(ROOT, ".work/flex", `${a.id}-${caseId}`);
    const before = await runCase({ id: a.id, sourceDir: approachDir(a.id), workDir: path.join(work, "before"), caseId });
    if (before.pass) throw new Error(`${a.id}/${caseId}: the case already passes before the solution, so it measures nothing`);
    const solved = path.join(work, "solved");
    fs.rmSync(solved, { recursive: true, force: true });
    fs.cpSync(approachDir(a.id), solved, { recursive: true, filter: (p) => !/node_modules|dist-|styled-system/.test(p) });
    const diff = applySolution(solved, caseId, a.id);
    const after = await runCase({ id: a.id, sourceDir: solved, workDir: path.join(work, "after"), caseId });
    rows.push({ approach: a.id, case: caseId, pass: after.pass, stageBefore: before.stage, ...diff, failures: after.failures });
    console.log(a.id, caseId, after.pass ? "pass" : "FAIL", `${diff.lines} lines in ${diff.files} files`);
  }
}
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, JSON.stringify({ node: process.version, rows }, null, 2) + "\n");
