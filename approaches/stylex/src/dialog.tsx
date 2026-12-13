import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import * as stylex from "@stylexjs/stylex";
import type { ComponentProps } from "react";
import { Button } from "./button";
import { color, radius } from "./tokens.stylex";

export const Dialog = BaseDialog.Root;
export function DialogTrigger(props: Omit<ComponentProps<typeof BaseDialog.Trigger>, "render" | "className" | "style">) {
  return <BaseDialog.Trigger render={<Button />} {...props} />;
}

export function DialogClose(props: Omit<ComponentProps<typeof BaseDialog.Close>, "render" | "className" | "style">) {
  return <BaseDialog.Close render={<Button intent="secondary" />} {...props} />;
}

const styles = stylex.create({
  backdrop: { position: "fixed", inset: 0, backgroundColor: "rgb(0 0 0 / 0.4)", transitionProperty: "opacity", transitionDuration: "150ms" },
  hidden: { opacity: 0 },
  popup: {
    position: "fixed", top: "50%", left: "50%", width: "24rem", transform: "translate(-50%, -50%)",
    borderWidth: 1, borderStyle: "solid", borderColor: color.line, borderRadius: radius.lg, backgroundColor: color.surface,
    padding: 24, color: color.ink, boxShadow: "0 20px 25px -5px rgb(0 0 0 / 0.1)",
  },
  title: { margin: 0, fontSize: 18, fontWeight: 600 },
  description: { margin: "8px 0 16px", fontSize: 16, color: color.inkFaint },
});

export function DialogContent({ children, ...rest }: Omit<ComponentProps<typeof BaseDialog.Popup>, "className" | "style">) {
  return (
    <BaseDialog.Portal>
      <BaseDialog.Backdrop data-testid="dialog-backdrop" className={(s) => stylex.props(styles.backdrop, s.transitionStatus !== undefined && styles.hidden).className ?? ""} />
      <BaseDialog.Popup data-testid="dialog-popup" className={stylex.props(styles.popup).className} {...rest}>
        {children}
      </BaseDialog.Popup>
    </BaseDialog.Portal>
  );
}

export function DialogTitle(props: Omit<ComponentProps<typeof BaseDialog.Title>, "className" | "style">) {
  return <BaseDialog.Title className={stylex.props(styles.title).className} {...props} />;
}

export function DialogDescription(props: Omit<ComponentProps<typeof BaseDialog.Description>, "className" | "style">) {
  return <BaseDialog.Description className={stylex.props(styles.description).className} {...props} />;
}
