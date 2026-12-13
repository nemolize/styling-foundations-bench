import { Button as BaseButton } from "@base-ui/react/button";
import type { ComponentProps } from "react";
import { cva, cx, type RecipeVariantProps } from "../styled-system/css";

const button = cva({
  base: {
    display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "2",
    borderWidth: "1px", borderStyle: "solid", borderColor: "transparent", borderRadius: "md", fontWeight: "semibold",
    cursor: "pointer", userSelect: "none", outline: "none",
    _focusVisible: { boxShadow: "0 0 0 2px {colors.fill}" },
  },
  variants: {
    intent: {
      primary: { backgroundColor: "fill", color: "onFill", _hover: { backgroundColor: "fillHover" } },
      secondary: { backgroundColor: "transparent", borderColor: "line", color: "ink", _hover: { backgroundColor: "surfaceHover" } },
      danger: { backgroundColor: "dangerSurface", borderColor: "dangerLine", color: "danger", _hover: { backgroundColor: "dangerHover" } },
    },
    size: {
      sm: { fontSize: "14px", padding: "6px 12px" },
      md: { fontSize: "16px", padding: "10px 16px" },
      lg: { fontSize: "18px", padding: "12px 24px" },
    },
    state: {
      default: {},
      loading: { opacity: 0.6, cursor: "progress" },
      disabled: { backgroundColor: "surfaceSunken", borderColor: "transparent", color: "inkFaint", cursor: "not-allowed", _hover: { backgroundColor: "surfaceSunken" } },
    },
  },
  defaultVariants: { intent: "primary", size: "md", state: "default" },
});

type ButtonVariants = NonNullable<RecipeVariantProps<typeof button>>;
export type ButtonSize = NonNullable<ButtonVariants["size"]>;
export type ButtonIntent = NonNullable<ButtonVariants["intent"]>;
export type ButtonState = NonNullable<ButtonVariants["state"]>;

export type ButtonProps = ButtonVariants & Omit<ComponentProps<typeof BaseButton>, "className" | "render"> & { className?: string };

export function Button({ size, intent, state, className, disabled, ...rest }: ButtonProps) {
  return (
    <BaseButton
      disabled={disabled || state === "disabled"}
      aria-busy={state === "loading" || undefined}
      className={cx(button({ size, intent, state }), className)}
      {...rest}
    />
  );
}
