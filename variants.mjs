// Variants: the axes and combinations of Button (size x intent x state) that the type checker accepts, per approach, read from the compiler API.
// A control checks that a value outside each axis is rejected. Needs typescript 6 (the 7.x native package has no compiler API yet).
// Usage: node variants.mjs [--out results/variants.json]
import fs from "node:fs";
import path from "node:path";
import ts from "typescript";
import { APPROACHES, ROOT, approachDir, assertNode, codegen, prepare, typecheck } from "./lib.mjs";
import { applySolution } from "./solve.mjs";

assertNode();
const out = process.argv.includes("--out") ? process.argv[process.argv.indexOf("--out") + 1] : path.join(ROOT, "results/variants.json");
const AXES = ["size", "intent", "state"];
const rows = [];
for (const a of APPROACHES) {
  const dir = prepare(path.join(ROOT, ".work/variants", a.id), { approachDir: approachDir(a.id) });
  if ((await codegen(dir, a.id)).exit !== 0) throw new Error(`${a.id}: codegen failed`);
  const cfg = ts.getParsedCommandLineOfConfigFile(path.join(dir, "tsconfig.json"), {}, { ...ts.sys, onUnRecoverableConfigFileDiagnostic: (d) => { throw new Error(ts.flattenDiagnosticMessageText(d.messageText, "\n")); } });
  const program = ts.createProgram(cfg.fileNames, cfg.options);
  const checker = program.getTypeChecker();
  const source = program.getSourceFile(path.join(dir, "src/button.tsx"));
  const sym = checker.getSymbolAtLocation(source).exports.get("Button");
  const props = checker.getTypeOfSymbol(sym).getCallSignatures()[0].getParameters()[0];
  const propsType = checker.getTypeOfSymbolAtLocation(props, source);
  const axes = {};
  for (const axis of AXES) {
    const member = propsType.getProperty(axis);
    if (!member) { axes[axis] = []; continue; }
    const t = checker.getNonNullableType(checker.getTypeOfSymbolAtLocation(member, source));
    axes[axis] = (t.isUnion() ? t.types : [t]).map((x) => (x.isStringLiteral() ? x.value : checker.typeToString(x)));
  }
  const combos = AXES.reduce((n, axis) => n * Math.max(axes[axis].length, 1), 1);
  const probe = path.join(dir, "src/__probe.tsx");
  const lines = AXES.flatMap((axis) => [
    ...axes[axis].map((v) => `<Button ${axis}="${v}">x</Button>;`),
    `// @ts-expect-error outside the axis\n<Button ${axis}="__none__">x</Button>;`,
  ]);
  fs.writeFileSync(probe, `import { Button } from "./button";\n${lines.join("\n")}\n`);
  const check = ts.createProgram([...cfg.fileNames, probe], cfg.options);
  const errors = ts.getPreEmitDiagnostics(check, check.getSourceFile(probe));
  const mutated = path.join(ROOT, ".work/variants-derived", a.id);
  fs.rmSync(mutated, { recursive: true, force: true });
  fs.cpSync(approachDir(a.id), mutated, { recursive: true, filter: (p) => !/node_modules|dist-|styled-system/.test(p) });
  applySolution(mutated, "variant", a.id, { skipTypeEdits: true });
  const derivedDir = prepare(path.join(ROOT, ".work/variants-derived-run", a.id), { approachDir: mutated, fixture: "variant.tsx" });
  if ((await codegen(derivedDir, a.id)).exit !== 0) throw new Error(`${a.id}: codegen failed`);
  const derived = (await typecheck(derivedDir)).exit === 0;
  if (errors.length !== 0) throw new Error(`${a.id}: the accept/reject control failed: ${errors.length} diagnostics`);
  rows.push({ approach: a.id, typeFollowsStyles: derived, axes, axisCounts: Object.fromEntries(AXES.map((x) => [x, axes[x].length])), combinations: combos, controlErrors: errors.length });
  console.log(a.id, JSON.stringify(rows.at(-1).axisCounts), combos, "control errors", errors.length);
}
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, JSON.stringify({ node: process.version, typescript: ts.version, rows }, null, 2) + "\n");
