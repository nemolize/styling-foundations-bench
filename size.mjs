// Shipped JS and CSS of each approach: Vite library build (react external), minified, then gzip level 9.
// `full` bundles the headless layer (Base UI or Radix) into the output; `own` leaves it as an external import.
// Usage: node size.mjs [--out results/size.json]
import fs from "node:fs";
import path from "node:path";
import { APPROACHES, ROOT, approachDir, assertNode, codegen, prepare, librarySize } from "./lib.mjs";

assertNode();
const out = process.argv.includes("--out") ? process.argv[process.argv.indexOf("--out") + 1] : path.join(ROOT, "results/size.json");
const rows = [];
for (const a of APPROACHES) {
  const dir = prepare(path.join(ROOT, ".work/size", a.id), { approachDir: approachDir(a.id) });
  const cg = await codegen(dir, a.id);
  if (cg.exit !== 0) throw new Error(`${a.id}: codegen failed\n${cg.out}`);
  for (const variant of ["full", "own"]) {
    const { files, sizes } = await librarySize(dir, variant, a.id);
    rows.push({ approach: a.id, variant, files, ...sizes });
  }
}
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, JSON.stringify({ node: process.version, rows }, null, 2) + "\n");
console.log(rows.map((r) => `${r.approach} ${r.variant}: js ${r.js.raw}/${r.js.gzip} css ${r.css.raw}/${r.css.gzip}`).join("\n"));
