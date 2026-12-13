import * as stylex from "@stylexjs/stylex";

export const color = stylex.defineVars({
  fill: "#1d4ed8",
  fillHover: "#1e40af",
  onFill: "#ffffff",
  ink: "#0f172a",
  inkFaint: "#94a3b8",
  line: "#cbd5e1",
  surface: "#ffffff",
  surfaceHover: "#f1f5f9",
  surfaceSunken: "#e2e8f0",
  danger: "#b91c1c",
  dangerSurface: "#fee2e2",
  dangerLine: "#fca5a5",
  dangerHover: "#fecaca",
});

export const radius = stylex.defineVars({ md: "8px", lg: "12px" });
