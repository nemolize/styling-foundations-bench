import { defineConfig } from "@pandacss/dev";

export default defineConfig({
  presets: ["@pandacss/preset-base", "@pandacss/preset-panda"],
  preflight: true,
  include: ["./src/**/*.{ts,tsx}"],
  outdir: "styled-system",
  theme: {
    extend: {
      tokens: {
        colors: {
          fill: { value: "#1d4ed8" },
          fillHover: { value: "#1e40af" },
          onFill: { value: "#ffffff" },
          ink: { value: "#0f172a" },
          inkFaint: { value: "#94a3b8" },
          line: { value: "#cbd5e1" },
          surface: { value: "#ffffff" },
          surfaceHover: { value: "#f1f5f9" },
          surfaceSunken: { value: "#e2e8f0" },
          danger: { value: "#b91c1c" },
          dangerSurface: { value: "#fee2e2" },
          dangerLine: { value: "#fca5a5" },
          dangerHover: { value: "#fecaca" },
        },
        radii: { md: { value: "8px" }, lg: { value: "12px" } },
      },
    },
  },
});
