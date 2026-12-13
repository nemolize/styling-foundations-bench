import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import zlib from "node:zlib";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

export const ROOT = path.dirname(fileURLToPath(import.meta.url));
export const NODE_VERSION = fs.readFileSync(path.join(ROOT, ".node-version"), "utf8").trim();
export const APPROACHES = [
  { id: "tailwind-base-ui", label: "Tailwind v4 + Base UI" },
  { id: "shadcn", label: "shadcn/ui" },
  { id: "panda", label: "Panda CSS" },
  { id: "vanilla-extract", label: "vanilla-extract" },
  { id: "stylex", label: "StyleX" },
  { id: "css-modules", label: "CSS Modules" },
];
const BIN = (name) => path.join(ROOT, "node_modules/.bin", name);

export function assertNode() {
  if (process.version !== `v${NODE_VERSION}`) throw new Error(`run on Node ${NODE_VERSION} (.node-version), not ${process.version}`);
}

export function run(cmd, args, { cwd, env = {}, timeoutMs = 300000 } = {}) {
  return new Promise((resolve) => {
    const t0 = performance.now();
    const child = spawn(cmd, args, { cwd, env: { ...process.env, ...env }, stdio: ["ignore", "pipe", "pipe"] });
    let out = "";
    child.stdout.on("data", (d) => (out += d));
    child.stderr.on("data", (d) => (out += d));
    const timer = setTimeout(() => child.kill("SIGKILL"), timeoutMs);
    child.on("close", (code) => {
      clearTimeout(timer);
      resolve({ exit: code, ms: performance.now() - t0, out });
    });
  });
}

const SKIP = new Set(["node_modules", "dist-lib", "dist-app", "styled-system", ".vite"]);
function copyTree(from, to) {
  fs.mkdirSync(to, { recursive: true });
  for (const e of fs.readdirSync(from, { withFileTypes: true })) {
    if (SKIP.has(e.name)) continue;
    const src = path.join(from, e.name);
    if (e.isDirectory()) copyTree(src, path.join(to, e.name));
    else fs.copyFileSync(src, path.join(to, e.name));
  }
}

export function prepare(dir, { approachDir, fixture = null }) {
  fs.rmSync(dir, { recursive: true, force: true });
  copyTree(approachDir, dir);
  copyTree(path.join(ROOT, "bench"), path.join(dir, "bench"));
  fs.copyFileSync(fixture ? path.join(ROOT, "tests/fixtures", fixture) : path.join(ROOT, "bench/fixture-none.tsx"), path.join(dir, "bench/fixture-case.tsx"));
  return dir;
}

export const approachDir = (id) => path.join(ROOT, "approaches", id);

export async function codegen(dir, id) {
  if (id !== "panda") return { exit: 0, ms: 0, out: "" };
  return run(BIN("panda"), ["codegen", "--silent"], { cwd: dir });
}

// Outputs of an earlier build are removed first: Tailwind's source scan would otherwise read them as class names.
export function viteBuild(dir, env = {}) {
  for (const d of ["dist-lib", "dist-app"]) fs.rmSync(path.join(dir, d), { recursive: true, force: true });
  return run(process.execPath, [path.join(ROOT, "node_modules/vite/bin/vite.js"), "build"], { cwd: dir, env });
}

export function typecheck(dir) {
  return run(BIN("tsc"), ["-p", "tsconfig.json", "--noEmit"], { cwd: dir });
}

export async function librarySize(dir, variant, label) {
  const r = await viteBuild(dir, { BENCH_MODE: "lib", ...(variant === "own" ? { BENCH_EXTERNAL: "headless" } : {}) });
  if (r.exit !== 0) throw new Error(`${label} ${variant}: build failed\n${r.out}`);
  const out = path.join(dir, "dist-lib");
  const files = fs.readdirSync(out).filter((f) => /\.(js|css)$/.test(f));
  const sizes = { js: { raw: 0, gzip: 0 }, css: { raw: 0, gzip: 0 } };
  let css = "";
  for (const f of files) {
    const buf = fs.readFileSync(path.join(out, f));
    const kind = f.endsWith(".css") ? "css" : "js";
    if (kind === "css") css += buf.toString();
    sizes[kind].raw += buf.length;
    sizes[kind].gzip += zlib.gzipSync(buf, { level: 9 }).length;
  }
  return { files, css, sizes };
}

export function clearCaches(dir) {
  for (const d of ["dist-lib", "dist-app", "node_modules/.vite", ".vite", "styled-system"]) fs.rmSync(path.join(dir, d), { recursive: true, force: true });
}

export function serve(root) {
  const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css" };
  const server = http.createServer((req, res) => {
    const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    const file = path.join(root, p === "/" ? "bench/index.html" : p);
    if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404).end(); return; }
    res.writeHead(200, { "content-type": types[path.extname(file)] ?? "application/octet-stream" });
    fs.createReadStream(file).pipe(res);
  });
  return new Promise((resolve) => server.listen(0, "127.0.0.1", () => resolve({ url: `http://127.0.0.1:${server.address().port}`, close: () => server.close() })));
}

const cpuTimes = () => os.cpus().reduce((a, c) => ({ idle: a.idle + c.times.idle, all: a.all + Object.values(c.times).reduce((x, y) => x + y, 0) }), { idle: 0, all: 0 });
export async function idleShare(ms = 1000) {
  const a = cpuTimes();
  await new Promise((r) => setTimeout(r, ms));
  const b = cpuTimes();
  return (b.idle - a.idle) / (b.all - a.all);
}
export async function waitQuiet(minIdle) {
  const limit = Number(process.env.WAIT_QUIET_SECONDS ?? 120);
  for (let i = 0; i < limit; i++) {
    const idle = await idleShare();
    if (idle >= minIdle) return idle;
  }
  throw new Error(`the machine never reached ${minIdle} idle in ${limit} s; close other apps and rerun`);
}

export const median = (xs) => { const s = [...xs].sort((a, b) => a - b); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
