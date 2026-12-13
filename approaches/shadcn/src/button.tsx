import type { ComponentProps } from "react";
import { Button as ShadButton } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const INTENT = { primary: "default", secondary: "outline", danger: "destructive" } as const;
const SIZE = { sm: "sm", md: "default", lg: "lg" } as const;

export type ButtonSize = keyof typeof SIZE;
export type ButtonIntent = keyof typeof INTENT;
export type ButtonState = "default" | "loading" | "disabled";

export type ButtonProps = {
  size?: ButtonSize;
  intent?: ButtonIntent;
  state?: ButtonState;
} & Omit<ComponentProps<"button">, "style">;

export function Button({ size = "md", intent = "primary", state = "default", className, disabled, ...rest }: ButtonProps) {
  return (
    <ShadButton
      variant={INTENT[intent]}
      size={SIZE[size]}
      disabled={disabled || state === "disabled"}
      aria-busy={state === "loading" || undefined}
      className={cn(state === "loading" && "cursor-progress opacity-60", className)}
      {...rest}
    />
  );
}
