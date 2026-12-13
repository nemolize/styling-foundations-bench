import { Tabs as BaseTabs } from "@base-ui/react/tabs";
import type { ComponentProps } from "react";
import { cn } from "./cn";

export const Tabs = BaseTabs.Root;

export function TabsList({ className, children, ...rest }: Omit<ComponentProps<typeof BaseTabs.List>, "className"> & { className?: string }) {
  return (
    <BaseTabs.List className={cn("relative flex gap-1 border-b border-line", className)} {...rest}>
      {children}
      <BaseTabs.Indicator data-testid="tabs-indicator" className="absolute -bottom-px left-(--active-tab-left) h-0.5 w-(--active-tab-width) bg-fill transition-[left,width]" />
    </BaseTabs.List>
  );
}

export function TabsTab({ className, ...rest }: Omit<ComponentProps<typeof BaseTabs.Tab>, "className"> & { className?: string }) {
  return <BaseTabs.Tab className={cn("cursor-pointer rounded-sm px-4 py-2.5 text-base font-semibold text-ink-faint outline-none hover:text-ink data-active:text-ink focus-visible:ring-2 focus-visible:ring-fill", className)} {...rest} />;
}

export function TabsPanel({ className, ...rest }: Omit<ComponentProps<typeof BaseTabs.Panel>, "className"> & { className?: string }) {
  return <BaseTabs.Panel className={cn("pt-4 text-base text-ink", className)} {...rest} />;
}
