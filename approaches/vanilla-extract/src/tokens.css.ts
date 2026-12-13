import { createGlobalTheme, globalStyle } from "@vanilla-extract/css";

export const vars = createGlobalTheme(":root", {
  color: {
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
  },
  radius: { md: "8px", lg: "12px" },
});

globalStyle("*, *::before, *::after", { boxSizing: "border-box" });
globalStyle("body", { margin: 0, fontFamily: "system-ui, sans-serif" });
globalStyle("button", { font: "inherit", margin: 0 });
