import { Select as BaseSelect } from "@base-ui/react/select";
import * as stylex from "@stylexjs/stylex";
import { color, radius } from "./tokens.stylex";

const styles = stylex.create({
  trigger: {
    display: "inline-flex", minWidth: "10rem", alignItems: "center", justifyContent: "space-between", gap: 8,
    borderWidth: 1, borderStyle: "solid", borderColor: color.line, borderRadius: radius.md,
    backgroundColor: { default: color.surface, ":hover": color.surfaceHover },
    padding: "8px 12px", fontSize: 16, color: color.ink, outline: "none",
    boxShadow: { default: null, ":focus-visible": `0 0 0 2px ${color.fill}` },
  },
  popup: {
    minWidth: "var(--anchor-width)", borderWidth: 1, borderStyle: "solid", borderColor: color.line, borderRadius: radius.md,
    backgroundColor: color.surface, padding: "4px 0", boxShadow: "0 10px 15px -3px rgb(0 0 0 / 0.1)",
  },
  item: { display: "flex", cursor: "default", alignItems: "center", gap: 8, padding: "8px 12px", fontSize: 16, color: color.ink, outline: "none" },
  highlighted: { backgroundColor: color.surfaceHover },
});

export type SelectOption = { value: string; label: string };
export type SelectProps = { options: readonly SelectOption[]; defaultValue?: string; placeholder?: string; xstyle?: stylex.StyleXStyles };

export function Select({ options, defaultValue, placeholder, xstyle }: SelectProps) {
  return (
    <BaseSelect.Root items={options} defaultValue={defaultValue ?? null}>
      <BaseSelect.Trigger data-testid="select-trigger" className={stylex.props(styles.trigger, xstyle).className}>
        <BaseSelect.Value placeholder={placeholder} />
        <BaseSelect.Icon>▾</BaseSelect.Icon>
      </BaseSelect.Trigger>
      <BaseSelect.Portal>
        <BaseSelect.Positioner sideOffset={4}>
          <BaseSelect.Popup className={stylex.props(styles.popup).className}>
            <BaseSelect.List>
              {options.map((o) => (
                <BaseSelect.Item key={o.value} value={o.value} className={(s) => stylex.props(styles.item, s.highlighted && styles.highlighted).className ?? ""}>
                  <BaseSelect.ItemText>{o.label}</BaseSelect.ItemText>
                  <BaseSelect.ItemIndicator>✓</BaseSelect.ItemIndicator>
                </BaseSelect.Item>
              ))}
            </BaseSelect.List>
          </BaseSelect.Popup>
        </BaseSelect.Positioner>
      </BaseSelect.Portal>
    </BaseSelect.Root>
  );
}
