import { Button as BaseButton } from "@base-ui/react/button";
import type { ComponentProps } from "react";
import { button, type ButtonVariants } from "./button.css";
import { cx } from "./cx";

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
