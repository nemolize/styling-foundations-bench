import { style } from "@vanilla-extract/css";
import { vars } from "./tokens.css";

export const trigger = style({
  display: "inline-flex", minWidth: "10rem", alignItems: "center", justifyContent: "space-between", gap: 8,
  border: `1px solid ${vars.color.line}`, borderRadius: vars.radius.md, background: vars.color.surface,
  padding: "8px 12px", fontSize: 16, color: vars.color.ink, outline: "none",
  selectors: { "&:hover": { background: vars.color.surfaceHover }, "&:focus-visible": { boxShadow: `0 0 0 2px ${vars.color.fill}` } },
});
export const popup = style({
  minWidth: "var(--anchor-width)", border: `1px solid ${vars.color.line}`, borderRadius: vars.radius.md,
  background: vars.color.surface, padding: "4px 0", boxShadow: "0 10px 15px -3px rgb(0 0 0 / 0.1)",
});
export const item = style({
  display: "flex", cursor: "default", alignItems: "center", gap: 8, padding: "8px 12px", fontSize: 16, color: vars.color.ink, outline: "none",
  selectors: { "&[data-highlighted]": { background: vars.color.surfaceHover } },
});
