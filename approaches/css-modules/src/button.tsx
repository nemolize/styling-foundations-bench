import { Button as BaseButton } from "@base-ui/react/button";
import type { ComponentProps } from "react";
import { cx } from "./cx";
import styles from "./button.module.css";

export type ButtonSize = "sm" | "md" | "lg";
export type ButtonIntent = "primary" | "secondary" | "danger";
export type ButtonState = "default" | "loading" | "disabled";

export type ButtonProps = {
  size?: ButtonSize;
  intent?: ButtonIntent;
  state?: ButtonState;
} & Omit<ComponentProps<typeof BaseButton>, "className" | "render"> & { className?: string };

export function Button({ size = "md", intent = "primary", state = "default", className, disabled, ...rest }: ButtonProps) {
  return (
    <BaseButton
      disabled={disabled || state === "disabled"}
      aria-busy={state === "loading" || undefined}
      className={cx(styles.button, styles[`intent-${intent}`], styles[`size-${size}`], state !== "default" && styles[`state-${state}`], className)}
      {...rest}
    />
  );
}
