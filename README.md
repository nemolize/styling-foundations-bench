# Styling foundation benchmark

Runner behind a Japanese article on which styling foundation suits a design system. Builds the same four components with six styling approaches and measures size, speed, flexibility, variants and how well an AI coding agent changes each one. Needs macOS or Linux on a machine with Node as pinned in `.node-version`; run it outside any sandbox that blocks Chromium or the network.

**Component set** = `Button` (props `size` sm|md|lg, `intent` primary|secondary|danger, `state` default|loading|disabled), `Dialog` (root, trigger, content with backdrop, title, description, close), `Select` (trigger, popup, items from an `options` prop) and `Tabs` (root, list with a sliding indicator, tab, panel). The shared contract every approach implements is `src/index.ts` of each folder under `approaches/` plus `bench/` (the page that mounts them).

| Approach | Folder | Headless layer |
|---|---|---|
| Tailwind CSS v4 + Base UI | `approaches/tailwind-base-ui` | Base UI |
| shadcn/ui | `approaches/shadcn` | Radix UI (shadcn's own); components fetched by `fetch-registry.mjs`, a thin adapter in `src/` gives them the shared contract |
| Panda CSS | `approaches/panda` | Base UI |
| vanilla-extract | `approaches/vanilla-extract` | Base UI |
| StyleX | `approaches/stylex` | Base UI |
| CSS Modules (baseline) | `approaches/css-modules` | Base UI |

```sh
npm install                          # every package pinned exactly in package.json
npx playwright install chromium-headless-shell
node pins.mjs                        # release commit and date of every subject -> results/pins.json
node size.mjs                        # results/size.json
node speed.mjs                       # results/build.jsonl, results/mount.jsonl (waits for the machine to be idle)
node flexibility.mjs                 # results/flexibility.json
node variants.mjs                    # results/variants.json
node ai.mjs --model <model id>       # results/ai.jsonl (calls the claude CLI; costs tokens)
node ai.mjs --model <model id> --out results/ai-haiku.jsonl   # the same tasks with a second, smaller model
node override-order.mjs              # results/override-order.json
node merge-size.mjs                  # results/merge-size.json
node summarize.mjs                   # results/tables.md, results/meta.json
```

- **Size**: a Vite library build per approach (`BENCH_MODE=lib`, React external, minified), JS and CSS summed over the output files, gzip level 9. `own` leaves the headless layer external.
- **Speed**: cold build = outputs, generated code and caches removed, new process (Panda's `panda codegen` counts); warm = the build right after. Mount = 1000 instances of one component rendered by `bench/` in a fresh headless Chromium, measured until the second animation frame after a synchronous render. 10 repetitions, approach order rotated, one component at a time. Each run waits until at least `--minidle` (default 0.75) of all cores are idle and records the share (`idleBefore`) and the Node version.
- **Flexibility**: `tests/cases.mjs` defines five cases; each must fail on the untouched approach and pass after the reference edit in `tests/solutions.mjs`. Cost = lines added plus removed and files touched. A case passes only if the production build succeeds and the browser reads the expected colour (after a type check, where the case asks for one).
- **Variants**: `variants.mjs` reads the accepted values of each `Button` axis from the TypeScript compiler API and checks that a value outside an axis is rejected. `typeFollowsStyles` = adding the new intent to the style definition alone, without touching a hand-written type declaration or the table whose keys are the type, still type-checks.
- **Override order**: `tests/override-ways.mjs` lists how a caller overrides one `Button`'s background, per approach. The consumer imports `Button` itself, so the order of its two import lines is the order of the stylesheets; the run stops unless the CSS rules reach the page in that order. Both the `primary` and `danger` intents are read in Chromium.
- **`tailwind-merge`**: the library build of the two Tailwind approaches with `cn()` as `twMerge(clsx(inputs))` and as `clsx(inputs)`; the run stops if the CSS differs.
- **AI executability**: each run gets a clean copy of one approach in a temporary directory outside the repository, the task text from `tests/cases.mjs`, a pinned model and no user memory files. A run passes iff the hidden case passes on the edited copy; infrastructure errors are rerun and counted separately. Tokens = input + cache + output of the whole run.

The files under `approaches/shadcn/src/components/ui/` are fetched from the shadcn/ui registry and keep its MIT license (`approaches/shadcn/LICENSE`).
