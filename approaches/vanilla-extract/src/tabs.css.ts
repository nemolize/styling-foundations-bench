import { style } from "@vanilla-extract/css";
import { vars } from "./tokens.css";

export const list = style({ position: "relative", display: "flex", gap: 4, borderBottom: `1px solid ${vars.color.line}` });
export const tab = style({
  cursor: "pointer", border: 0, borderRadius: 4, background: "none", padding: "10px 16px", fontSize: 16, fontWeight: 600, color: vars.color.inkFaint, outline: "none",
  selectors: { "&:hover": { color: vars.color.ink }, "&[data-active]": { color: vars.color.ink }, "&:focus-visible": { boxShadow: `0 0 0 2px ${vars.color.fill}` } },
});
export const indicator = style({
  position: "absolute", bottom: -1, left: "var(--active-tab-left)", height: 2, width: "var(--active-tab-width)",
  background: vars.color.fill, transition: "left 150ms, width 150ms",
});
export const panel = style({ paddingTop: 16, fontSize: 16, color: vars.color.ink });
