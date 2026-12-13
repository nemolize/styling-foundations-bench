import type { ComponentProps } from "react";
import { Dialog, DialogClose as ShadClose, DialogContent as ShadContent, DialogDescription, DialogTitle, DialogTrigger as ShadTrigger } from "@/components/ui/dialog";
import { Button } from "./button";

export { Dialog, DialogDescription, DialogTitle };

export function DialogTrigger({ children, ...rest }: Omit<ComponentProps<typeof ShadTrigger>, "asChild">) {
  return (
    <ShadTrigger asChild {...rest}>
      <Button>{children}</Button>
    </ShadTrigger>
  );
}

export function DialogClose({ children, ...rest }: Omit<ComponentProps<typeof ShadClose>, "asChild">) {
  return (
    <ShadClose asChild {...rest}>
      <Button intent="secondary">{children}</Button>
    </ShadClose>
  );
}

export function DialogContent(props: Omit<ComponentProps<typeof ShadContent>, "showCloseButton">) {
  return <ShadContent showCloseButton={false} {...props} />;
}
