// What `tailwind-merge` adds to the shipped bytes of the two Tailwind approaches: the library build with `cn()` as
// `twMerge(clsx(inputs))` and as `clsx(inputs)` alone.
// Usage: node merge-size.mjs [--out results/merge-size.json]
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { ROOT, approachDir, assertNode, librarySize, prepare } from "./lib.mjs";
import { applyOp } from "./solve.mjs";
import { clsxOnlyCn } from "./tests/override-ways.mjs";

assertNode();
const out = process.argv.includes("--out") ? process.argv[process.argv.indexOf("--out") + 1] : path.join(ROOT, "results/merge-size.json");
const CN_FILE = { "tailwind-base-ui": "src/cn.ts", shadcn: "src/lib/utils.ts" };
const rows = [];
for (const [id, file] of Object.entries(CN_FILE)) {
  for (const variant of ["full", "own"]) {
    const built = {};
    for (const cn of ["merge", "clsx"]) {
      const dir = prepare(path.join(ROOT, ".work/merge-size", `${id}-${cn}`), { approachDir: approachDir(id) });
      if (cn === "clsx") applyOp(dir, clsxOnlyCn(file), id);
      built[cn] = await librarySize(dir, variant, `${id} ${cn}`);
    }
    if (built.merge.css !== built.clsx.css) throw new Error(`${id} ${variant}: the CSS differs, so the JS difference is not the whole difference`);
    rows.push({ approach: id, variant, merge: built.merge.sizes, clsx: built.clsx.sizes });
  }
}
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, JSON.stringify({ node: process.version, date: new Date().toISOString().slice(0, 10), os: `${os.type()} ${os.release()} ${os.arch()}`, rows }, null, 2) + "\n");
console.log(rows.map((r) => `${r.approach} ${r.variant}: js gzip ${r.merge.js.gzip} -> ${r.clsx.js.gzip}`).join("\n"));
