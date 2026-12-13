// Writes the shadcn/ui components as `shadcn add` does: the built `new-york-v4` registry items (Tailwind v4 + Radix), with the CLI's two import rewrites.
// Usage: node fetch-registry.mjs   (network; rewrites the fetched files and registry.lock.json)
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const here = path.dirname(new URL(import.meta.url).pathname);
const ITEMS = ["button", "dialog", "select", "tabs"];
const lock = {};
for (const name of ITEMS) {
  const url = `https://ui.shadcn.com/r/styles/new-york-v4/${name}.json`;
  const item = await (await fetch(url)).json();
  const [file] = item.files;
  const content = file.content
    .replaceAll('from "cn"', 'from "@/lib/utils"')
    .replaceAll("@/registry/new-york-v4/ui/", "@/components/ui/");
  const dest = path.join(here, "src/components/ui", `${name}.tsx`);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  // Only edit to a stock file: test hooks on the dialog parts the benchmark reads (the lock keeps the stock hash).
  const hooked = name === "dialog"
    ? content.replace('data-slot="dialog-overlay"', 'data-slot="dialog-overlay"\n      data-testid="dialog-backdrop"').replace('data-slot="dialog-content"', 'data-slot="dialog-content"\n        data-testid="dialog-popup"')
    : content;
  fs.writeFileSync(dest, hooked);
  lock[name] = { url, sha256: crypto.createHash("sha256").update(content).digest("hex") };
}

const colors = await (await fetch("https://ui.shadcn.com/r/colors/neutral.json")).json();
const vars = (o) => Object.entries(o).map(([k, v]) => `  --${k}: ${v};`).join("\n");
const light = { ...colors.inlineColors.light };
const dark = colors.inlineColors.dark;
const mapped = Object.keys(light).filter((k) => k !== "radius").map((k) => `  --color-${k}: var(--${k});`).join("\n");
fs.writeFileSync(path.join(here, "src/styles.css"), `@import "tailwindcss";
@import "tw-animate-css";

@custom-variant dark (&:is(.dark *));

@theme inline {
  --radius-sm: calc(var(--radius) - 4px);
  --radius-md: calc(var(--radius) - 2px);
  --radius-lg: var(--radius);
  --radius-xl: calc(var(--radius) + 4px);
${mapped}
}

:root {
${vars(light)}
}

.dark {
${vars(dark)}
}

@layer base {
  * {
    @apply border-border outline-ring/50;
  }
  body {
    @apply bg-background text-foreground;
  }
}
`);
fs.mkdirSync(path.join(here, "src/lib"), { recursive: true });
fs.writeFileSync(path.join(here, "src/lib/utils.ts"), `import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
`);
fs.writeFileSync(path.join(here, "registry.lock.json"), JSON.stringify({ fetched: new Date().toISOString().slice(0, 10), cli: `shadcn@${JSON.parse(fs.readFileSync(path.join(here, "../../package.json"), "utf8")).dependencies.shadcn}`, items: lock }, null, 2) + "\n");
