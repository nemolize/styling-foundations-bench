import fs from "node:fs";
import path from "node:path";
import { SOLUTIONS } from "./tests/solutions.mjs";

export function applyOp(dir, op, where) {
  const p = path.join(dir, op.file);
  if (op.op === "put") {
    fs.mkdirSync(path.dirname(p), { recursive: true });
    fs.writeFileSync(p, op.text);
    return;
  }
  const text = fs.readFileSync(p, "utf8");
  if (text.split(op.from).length !== 2) throw new Error(`${where}: ${op.file} does not contain exactly one of: ${op.from.slice(0, 60)}`);
  fs.writeFileSync(p, text.replace(op.from, () => op.to));
}

export function applySolution(dir, caseId, id, { skipTypeEdits = false } = {}) {
  const ops = SOLUTIONS[caseId][id].filter((op) => !(skipTypeEdits && op.type));
  const files = new Set();
  let added = 0, removed = 0;
  const before = new Map();
  for (const op of ops) {
    const p = path.join(dir, op.file);
    if (!before.has(op.file)) before.set(op.file, fs.existsSync(p) ? fs.readFileSync(p, "utf8") : null);
    applyOp(dir, op, `${id}/${caseId}`);
    files.add(op.file);
  }
  for (const [file, old] of before) {
    const now = fs.readFileSync(path.join(dir, file), "utf8");
    const lines = (t) => (t === null || t === "" ? [] : t.replace(/\n$/, "").split("\n"));
    const a = lines(old), b = lines(now);
    const count = new Map();
    for (const l of a) count.set(l, (count.get(l) ?? 0) + 1);
    let common = 0;
    for (const l of b) if (count.get(l) > 0) { common++; count.set(l, count.get(l) - 1); }
    removed += a.length - common;
    added += b.length - common;
  }
  return { files: files.size, added, removed, lines: added + removed };
}
