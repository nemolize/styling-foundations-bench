import { Tabs as BaseTabs } from "@base-ui/react/tabs";
import type { ComponentProps } from "react";
import { cx } from "./cx";
import styles from "./tabs.module.css";

export const Tabs = BaseTabs.Root;

export function TabsList({ className, children, ...rest }: Omit<ComponentProps<typeof BaseTabs.List>, "className"> & { className?: string }) {
  return (
    <BaseTabs.List className={cx(styles.list, className)} {...rest}>
      {children}
      <BaseTabs.Indicator data-testid="tabs-indicator" className={styles.indicator} />
    </BaseTabs.List>
  );
}

export function TabsTab({ className, ...rest }: Omit<ComponentProps<typeof BaseTabs.Tab>, "className"> & { className?: string }) {
  return <BaseTabs.Tab className={cx(styles.tab, className)} {...rest} />;
}

export function TabsPanel({ className, ...rest }: Omit<ComponentProps<typeof BaseTabs.Panel>, "className"> & { className?: string }) {
  return <BaseTabs.Panel className={cx(styles.panel, className)} {...rest} />;
}
