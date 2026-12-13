import { Button as BaseButton } from "@base-ui/react/button";
import * as stylex from "@stylexjs/stylex";
import type { ComponentProps } from "react";
import { color, radius } from "./tokens.stylex";

export type ButtonSize = "sm" | "md" | "lg";
export type ButtonIntent = "primary" | "secondary" | "danger";
export type ButtonState = "default" | "loading" | "disabled";

const base = stylex.create({
  root: {
    display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8,
    borderWidth: 1, borderStyle: "solid", borderColor: "transparent", borderRadius: radius.md, fontWeight: 600,
    cursor: "pointer", userSelect: "none", outline: "none",
    boxShadow: { default: null, ":focus-visible": `0 0 0 2px ${color.fill}` },
  },
});

const intents = stylex.create({
  primary: { backgroundColor: { default: color.fill, ":hover": color.fillHover }, color: color.onFill },
  secondary: { backgroundColor: { default: "transparent", ":hover": color.surfaceHover }, borderColor: color.line, color: color.ink },
  danger: { backgroundColor: { default: color.dangerSurface, ":hover": color.dangerHover }, borderColor: color.dangerLine, color: color.danger },
});

const sizes = stylex.create({
  sm: { fontSize: 14, padding: "6px 12px" },
  md: { fontSize: 16, padding: "10px 16px" },
  lg: { fontSize: 18, padding: "12px 24px" },
});

const states = stylex.create({
  default: {},
  loading: { opacity: 0.6, cursor: "progress" },
  disabled: { backgroundColor: color.surfaceSunken, borderColor: "transparent", color: color.inkFaint, cursor: "not-allowed" },
});

export type ButtonProps = {
  size?: ButtonSize;
  intent?: ButtonIntent;
  state?: ButtonState;
  xstyle?: stylex.StyleXStyles;
} & Omit<ComponentProps<typeof BaseButton>, "className" | "style" | "render">;

export function Button({ size = "md", intent = "primary", state = "default", xstyle, disabled, ...rest }: ButtonProps) {
  const { className, style } = stylex.props(base.root, intents[intent], sizes[size], states[state], xstyle);
  return <BaseButton disabled={disabled || state === "disabled"} aria-busy={state === "loading" || undefined} className={className} style={style} {...rest} />;
}
