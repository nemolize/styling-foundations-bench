import { style } from "@vanilla-extract/css";
import { vars } from "./tokens.css";

export const backdrop = style({
  position: "fixed", inset: 0, background: "rgb(0 0 0 / 0.4)", transition: "opacity 150ms",
  selectors: { "&[data-starting-style]": { opacity: 0 }, "&[data-ending-style]": { opacity: 0 } },
});
export const popup = style({
  position: "fixed", top: "50%", left: "50%", width: "24rem", transform: "translate(-50%, -50%)",
  border: `1px solid ${vars.color.line}`, borderRadius: vars.radius.lg, background: vars.color.surface,
  padding: 24, color: vars.color.ink, boxShadow: "0 20px 25px -5px rgb(0 0 0 / 0.1)",
});
export const title = style({ margin: 0, fontSize: 18, fontWeight: 600 });
export const description = style({ margin: "8px 0 16px", fontSize: 16, color: vars.color.inkFaint });
