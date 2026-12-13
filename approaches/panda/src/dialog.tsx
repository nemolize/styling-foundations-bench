import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import type { ComponentProps } from "react";
import { Button } from "./button";
import { css, cx } from "../styled-system/css";

export const Dialog = BaseDialog.Root;
export function DialogTrigger(props: Omit<ComponentProps<typeof BaseDialog.Trigger>, "render" | "className" | "style">) {
  return <BaseDialog.Trigger render={<Button />} {...props} />;
}

export function DialogClose(props: Omit<ComponentProps<typeof BaseDialog.Close>, "render" | "className" | "style">) {
  return <BaseDialog.Close render={<Button intent="secondary" />} {...props} />;
}

const own = (className: unknown) => (typeof className === "string" ? className : undefined);

const backdrop = css({ position: "fixed", inset: "0", backgroundColor: "rgb(0 0 0 / 0.4)", transition: "opacity 150ms", "&[data-starting-style], &[data-ending-style]": { opacity: 0 } });
const popup = css({
  position: "fixed", top: "50%", left: "50%", width: "24rem", transform: "translate(-50%, -50%)",
  borderWidth: "1px", borderStyle: "solid", borderColor: "line", borderRadius: "lg", backgroundColor: "surface",
  padding: "24px", color: "ink", boxShadow: "0 20px 25px -5px rgb(0 0 0 / 0.1)",
});
const title = css({ margin: "0", fontSize: "18px", fontWeight: "semibold" });
const description = css({ margin: "8px 0 16px", fontSize: "16px", color: "inkFaint" });

export function DialogContent({ className, children, ...rest }: ComponentProps<typeof BaseDialog.Popup>) {
  return (
    <BaseDialog.Portal>
      <BaseDialog.Backdrop data-testid="dialog-backdrop" className={backdrop} />
      <BaseDialog.Popup data-testid="dialog-popup" className={cx(popup, own(className))} {...rest}>
        {children}
      </BaseDialog.Popup>
    </BaseDialog.Portal>
  );
}

export function DialogTitle({ className, ...rest }: ComponentProps<typeof BaseDialog.Title>) {
  return <BaseDialog.Title className={cx(title, own(className))} {...rest} />;
}

export function DialogDescription({ className, ...rest }: ComponentProps<typeof BaseDialog.Description>) {
  return <BaseDialog.Description className={cx(description, own(className))} {...rest} />;
}
