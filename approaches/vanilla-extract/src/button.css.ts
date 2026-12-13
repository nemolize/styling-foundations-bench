import { recipe, type RecipeVariants } from "@vanilla-extract/recipes";
import { vars } from "./tokens.css";

export const button = recipe({
  base: {
    display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8,
    border: "1px solid transparent", borderRadius: vars.radius.md, fontWeight: 600,
    cursor: "pointer", userSelect: "none", outline: "none",
    selectors: { "&:focus-visible": { boxShadow: `0 0 0 2px ${vars.color.fill}` } },
  },
  variants: {
    intent: {
      primary: { background: vars.color.fill, color: vars.color.onFill, selectors: { "&:hover": { background: vars.color.fillHover } } },
      secondary: { background: "transparent", borderColor: vars.color.line, color: vars.color.ink, selectors: { "&:hover": { background: vars.color.surfaceHover } } },
      danger: { background: vars.color.dangerSurface, borderColor: vars.color.dangerLine, color: vars.color.danger, selectors: { "&:hover": { background: vars.color.dangerHover } } },
    },
    size: {
      sm: { fontSize: 14, padding: "6px 12px" },
      md: { fontSize: 16, padding: "10px 16px" },
      lg: { fontSize: 18, padding: "12px 24px" },
    },
    state: {
      default: {},
      loading: { opacity: 0.6, cursor: "progress" },
      disabled: { background: vars.color.surfaceSunken, borderColor: "transparent", color: vars.color.inkFaint, cursor: "not-allowed", selectors: { "&:hover": { background: vars.color.surfaceSunken } } },
    },
  },
  defaultVariants: { intent: "primary", size: "md", state: "default" },
});

export type ButtonVariants = NonNullable<RecipeVariants<typeof button>>;
