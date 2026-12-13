import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import type { ComponentProps } from "react";
import { Button } from "./button";
import { cx } from "./cx";
import styles from "./dialog.module.css";

export const Dialog = BaseDialog.Root;
export function DialogTrigger(props: Omit<ComponentProps<typeof BaseDialog.Trigger>, "render" | "className" | "style">) {
  return <BaseDialog.Trigger render={<Button />} {...props} />;
}

export function DialogClose(props: Omit<ComponentProps<typeof BaseDialog.Close>, "render" | "className" | "style">) {
  return <BaseDialog.Close render={<Button intent="secondary" />} {...props} />;
}

const own = (className: unknown) => (typeof className === "string" ? className : undefined);

export function DialogContent({ className, children, ...rest }: ComponentProps<typeof BaseDialog.Popup>) {
  return (
    <BaseDialog.Portal>
      <BaseDialog.Backdrop data-testid="dialog-backdrop" className={styles.backdrop} />
      <BaseDialog.Popup data-testid="dialog-popup" className={cx(styles.popup, own(className))} {...rest}>
        {children}
      </BaseDialog.Popup>
    </BaseDialog.Portal>
  );
}

export function DialogTitle({ className, ...rest }: ComponentProps<typeof BaseDialog.Title>) {
  return <BaseDialog.Title className={cx(styles.title, own(className))} {...rest} />;
}

export function DialogDescription({ className, ...rest }: ComponentProps<typeof BaseDialog.Description>) {
  return <BaseDialog.Description className={cx(styles.description, own(className))} {...rest} />;
}
