import { Tabs as BaseTabs } from "@base-ui/react/tabs";
import * as stylex from "@stylexjs/stylex";
import type { ComponentProps } from "react";
import { color } from "./tokens.stylex";

export const Tabs = BaseTabs.Root;

const styles = stylex.create({
  list: { position: "relative", display: "flex", gap: 4, borderBottomWidth: 1, borderBottomStyle: "solid", borderBottomColor: color.line },
  tab: {
    cursor: "pointer", borderWidth: 0, borderRadius: 4, backgroundColor: "transparent", padding: "10px 16px", fontSize: 16, fontWeight: 600,
    color: { default: color.inkFaint, ":hover": color.ink }, outline: "none",
    boxShadow: { default: null, ":focus-visible": `0 0 0 2px ${color.fill}` },
  },
  tabActive: { color: color.ink },
  indicator: {
    position: "absolute", bottom: -1, left: "var(--active-tab-left)", height: 2, width: "var(--active-tab-width)",
    backgroundColor: color.fill, transitionProperty: "left, width", transitionDuration: "150ms",
  },
  panel: { paddingTop: 16, fontSize: 16, color: color.ink },
});

export function TabsList({ xstyle, children, ...rest }: Omit<ComponentProps<typeof BaseTabs.List>, "className" | "style"> & { xstyle?: stylex.StyleXStyles }) {
  return (
    <BaseTabs.List className={stylex.props(styles.list, xstyle).className} {...rest}>
      {children}
      <BaseTabs.Indicator data-testid="tabs-indicator" className={stylex.props(styles.indicator).className} />
    </BaseTabs.List>
  );
}

export function TabsTab({ xstyle, ...rest }: Omit<ComponentProps<typeof BaseTabs.Tab>, "className" | "style"> & { xstyle?: stylex.StyleXStyles }) {
  return <BaseTabs.Tab className={(s) => stylex.props(styles.tab, s.active && styles.tabActive, xstyle).className ?? ""} {...rest} />;
}

export function TabsPanel({ xstyle, ...rest }: Omit<ComponentProps<typeof BaseTabs.Panel>, "className" | "style"> & { xstyle?: stylex.StyleXStyles }) {
  return <BaseTabs.Panel className={stylex.props(styles.panel, xstyle).className} {...rest} />;
}
