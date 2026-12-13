import { Tabs as BaseTabs } from "@base-ui/react/tabs";
import type { ComponentProps } from "react";
import { css, cx } from "../styled-system/css";

export const Tabs = BaseTabs.Root;

const list = css({ position: "relative", display: "flex", gap: "1", borderBottomWidth: "1px", borderBottomStyle: "solid", borderBottomColor: "line" });
const tab = css({
  cursor: "pointer", borderWidth: "0", borderRadius: "4px", backgroundColor: "transparent", padding: "10px 16px", fontSize: "16px", fontWeight: "semibold", color: "inkFaint", outline: "none",
  _hover: { color: "ink" }, "&[data-active]": { color: "ink" }, _focusVisible: { boxShadow: "0 0 0 2px {colors.fill}" },
});
const indicator = css({
  position: "absolute", bottom: "-1px", left: "var(--active-tab-left)", height: "2px", width: "var(--active-tab-width)",
  backgroundColor: "fill", transition: "left 150ms, width 150ms",
});
const panel = css({ paddingTop: "16px", fontSize: "16px", color: "ink" });

export function TabsList({ className, children, ...rest }: Omit<ComponentProps<typeof BaseTabs.List>, "className"> & { className?: string }) {
  return (
    <BaseTabs.List className={cx(list, className)} {...rest}>
      {children}
      <BaseTabs.Indicator data-testid="tabs-indicator" className={indicator} />
    </BaseTabs.List>
  );
}

export function TabsTab({ className, ...rest }: Omit<ComponentProps<typeof BaseTabs.Tab>, "className"> & { className?: string }) {
  return <BaseTabs.Tab className={cx(tab, className)} {...rest} />;
}

export function TabsPanel({ className, ...rest }: Omit<ComponentProps<typeof BaseTabs.Panel>, "className"> & { className?: string }) {
  return <BaseTabs.Panel className={cx(panel, className)} {...rest} />;
}
