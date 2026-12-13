// The runner copies this folder next to the approach, so ./bench is always the sibling of src/.
import path from "node:path";
import react from "@vitejs/plugin-react";

const root = process.cwd();
const mode = process.env.BENCH_MODE ?? "app"; // app = the page the browser mounts, lib = the prebuilt package a design system ships
const fixture = process.env.BENCH_FIXTURE ?? path.join(root, "bench/fixture-case.tsx");
const externalHeadless = process.env.BENCH_EXTERNAL === "headless";

const EXTERNAL = ["react", "react-dom", "react/jsx-runtime"];
const HEADLESS = [/^@base-ui\/react/, /^radix-ui/, /^@radix-ui\//];

export function makeConfig({ plugins = [], css = {} } = {}) {
  return {
    root,
    plugins: [react(), ...plugins],
    css,
    logLevel: "warn",
    resolve: { alias: { "@approach": path.join(root, "src/index.ts"), "@fixture": fixture } },
    build: mode === "lib"
      ? {
          outDir: "dist-lib",
          emptyOutDir: true,
          minify: true,
          cssMinify: true,
          cssCodeSplit: false,
          lib: { entry: path.join(root, "src/index.ts"), formats: ["es"], fileName: "index" },
          rollupOptions: { external: [...EXTERNAL, ...(externalHeadless ? HEADLESS : [])] },
        }
      : {
          outDir: "dist-app",
          emptyOutDir: true,
          minify: true,
          cssCodeSplit: false,
          rollupOptions: { input: path.join(root, "bench/index.html") },
        },
  };
}
