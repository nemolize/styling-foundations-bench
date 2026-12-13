import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import type { ComponentProps } from "react";
import { Button } from "./button";
import { cn } from "./cn";

export const Dialog = BaseDialog.Root;
export function DialogTrigger(props: Omit<ComponentProps<typeof BaseDialog.Trigger>, "render" | "className" | "style">) {
  return <BaseDialog.Trigger render={<Button />} {...props} />;
}

export function DialogClose(props: Omit<ComponentProps<typeof BaseDialog.Close>, "render" | "className" | "style">) {
  return <BaseDialog.Close render={<Button intent="secondary" />} {...props} />;
}

export function DialogContent({ className, children, ...rest }: ComponentProps<typeof BaseDialog.Popup>) {
  return (
    <BaseDialog.Portal>
      <BaseDialog.Backdrop data-testid="dialog-backdrop" className="fixed inset-0 bg-black/40 transition-opacity data-ending-style:opacity-0 data-starting-style:opacity-0" />
      <BaseDialog.Popup
        data-testid="dialog-popup"
        className={cn("fixed top-1/2 left-1/2 w-96 -translate-x-1/2 -translate-y-1/2 rounded-lg border border-line bg-surface p-6 text-ink shadow-xl", typeof className === "string" ? className : undefined)}
        {...rest}
      >
        {children}
      </BaseDialog.Popup>
    </BaseDialog.Portal>
  );
}

export function DialogTitle({ className, ...rest }: ComponentProps<typeof BaseDialog.Title>) {
  return <BaseDialog.Title className={cn("text-lg font-semibold", typeof className === "string" ? className : undefined)} {...rest} />;
}

export function DialogDescription({ className, ...rest }: ComponentProps<typeof BaseDialog.Description>) {
  return <BaseDialog.Description className={cn("mt-2 mb-4 text-base text-ink-faint", typeof className === "string" ? className : undefined)} {...rest} />;
}
