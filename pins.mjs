// Resolves every measured subject to the commit its release tag points at (`git ls-remote`, peeled for annotated tags) and the commit's date from GitHub. Writes results/pins.json. Needs network and an authenticated `gh`.
// Usage: node pins.mjs
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { ROOT } from "./lib.mjs";

const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8")).dependencies;
const SUBJECTS = [
  { name: "Tailwind CSS", npm: "tailwindcss", repo: "tailwindlabs/tailwindcss", tag: "v4.3.5" },
  { name: "Base UI", npm: "@base-ui/react", repo: "mui/base-ui", tag: "v1.9.0" },
  { name: "shadcn/ui CLI", npm: "shadcn", repo: "shadcn-ui/ui", tag: "shadcn@4.23.0" },
  { name: "Radix UI (radix-ui)", npm: "radix-ui", repo: "radix-ui/primitives", tag: null },
  { name: "Panda CSS", npm: "@pandacss/dev", repo: "chakra-ui/panda", tag: "@pandacss/dev@2.5.0" },
  { name: "vanilla-extract", npm: "@vanilla-extract/css", repo: "vanilla-extract-css/vanilla-extract", tag: "@vanilla-extract/css@1.21.3" },
  { name: "StyleX", npm: "@stylexjs/stylex", repo: "facebook/stylex", tag: "0.19.2" },
];
const sh = (cmd, args) => execFileSync(cmd, args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
const rows = [];
for (const s of SUBJECTS) {
  const version = pkg[s.npm];
  if (!version) throw new Error(`${s.npm} is not pinned in package.json`);
  if (s.tag === null) { rows.push({ ...s, version, sha: null, date: null }); console.log(s.name, version, "(no release tag in its repository)"); continue; }
  if (!s.tag.endsWith(version)) throw new Error(`${s.npm}: tag ${s.tag} does not end in the pinned version ${version}`);
  const refs = sh("git", ["ls-remote", "--tags", `https://github.com/${s.repo}.git`, s.tag, `${s.tag}^{}`]).split("\n").filter(Boolean).map((l) => l.split("\t"));
  const hit = refs.find(([, ref]) => ref.endsWith("^{}")) ?? refs.find(([, ref]) => ref === `refs/tags/${s.tag}`);
  if (!hit || !/^[0-9a-f]{40}$/.test(hit[0])) throw new Error(`tag ${s.tag} not found in ${s.repo}`);
  const sha = hit[0];
  const date = sh("gh", ["api", `repos/${s.repo}/commits/${sha}`, "--jq", ".commit.committer.date"]);
  rows.push({ ...s, version, sha, date });
  console.log(s.name, version, sha.slice(0, 10), date);
}
const ds = "banaris/design-system";
const dsSha = sh("gh", ["api", `repos/${ds}/commits/HEAD`, "--jq", ".sha"]);
const dsDate = sh("gh", ["api", `repos/${ds}/commits/${dsSha}`, "--jq", ".commit.committer.date"]);
const registry = JSON.parse(fs.readFileSync(path.join(ROOT, "approaches/shadcn/registry.lock.json"), "utf8"));
const asOf = new Date().toISOString().slice(0, 10);
fs.mkdirSync(path.join(ROOT, "results"), { recursive: true });
fs.writeFileSync(path.join(ROOT, "results/pins.json"), JSON.stringify({ asOf, subjects: rows, reference: { repo: ds, sha: dsSha, date: dsDate }, shadcnRegistry: registry }, null, 2) + "\n");
