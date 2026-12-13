import { Button as BaseButton } from "@base-ui/react/button";
import type { ComponentProps } from "react";
import { cn } from "./cn";

export type ButtonSize = "sm" | "md" | "lg";
export type ButtonIntent = "primary" | "secondary" | "danger";
export type ButtonState = "default" | "loading" | "disabled";

const BASE = "inline-flex items-center justify-center gap-2 rounded-md border border-solid font-semibold cursor-pointer select-none outline-none focus-visible:ring-2 focus-visible:ring-fill";

const INTENT: Record<ButtonIntent, string> = {
  primary: "bg-fill border-transparent text-on-fill hover:bg-fill-hover",
  secondary: "bg-transparent border-line text-ink hover:bg-surface-hover",
  danger: "bg-danger-surface border-danger-line text-danger hover:bg-danger-hover",
};

const SIZE: Record<ButtonSize, string> = {
  sm: "text-sm px-3 py-1.5",
  md: "text-base px-4 py-2.5",
  lg: "text-lg px-6 py-3",
};

const STATE: Record<ButtonState, string> = {
  default: "",
  loading: "opacity-60 cursor-progress",
  disabled: "bg-surface-sunken border-transparent text-ink-faint cursor-not-allowed hover:bg-surface-sunken",
};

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
      className={cn(BASE, INTENT[intent], SIZE[size], STATE[state], className)}
      {...rest}
    />
  );
}
