import { Select as BaseSelect } from "@base-ui/react/select";
import { css, cx } from "../styled-system/css";

const trigger = css({
  display: "inline-flex", minWidth: "10rem", alignItems: "center", justifyContent: "space-between", gap: "2",
  borderWidth: "1px", borderStyle: "solid", borderColor: "line", borderRadius: "md", backgroundColor: "surface",
  padding: "8px 12px", fontSize: "16px", color: "ink", outline: "none",
  _hover: { backgroundColor: "surfaceHover" }, _focusVisible: { boxShadow: "0 0 0 2px {colors.fill}" },
});
const popup = css({
  minWidth: "var(--anchor-width)", borderWidth: "1px", borderStyle: "solid", borderColor: "line", borderRadius: "md",
  backgroundColor: "surface", padding: "4px 0", boxShadow: "0 10px 15px -3px rgb(0 0 0 / 0.1)",
});
const item = css({
  display: "flex", cursor: "default", alignItems: "center", gap: "2", padding: "8px 12px", fontSize: "16px", color: "ink", outline: "none",
  "&[data-highlighted]": { backgroundColor: "surfaceHover" },
});

export type SelectOption = { value: string; label: string };
export type SelectProps = { options: readonly SelectOption[]; defaultValue?: string; placeholder?: string; className?: string };

export function Select({ options, defaultValue, placeholder, className }: SelectProps) {
  return (
    <BaseSelect.Root items={options} defaultValue={defaultValue ?? null}>
      <BaseSelect.Trigger data-testid="select-trigger" className={cx(trigger, className)}>
        <BaseSelect.Value placeholder={placeholder} />
        <BaseSelect.Icon>▾</BaseSelect.Icon>
      </BaseSelect.Trigger>
      <BaseSelect.Portal>
        <BaseSelect.Positioner sideOffset={4}>
          <BaseSelect.Popup className={popup}>
            <BaseSelect.List>
              {options.map((o) => (
                <BaseSelect.Item key={o.value} value={o.value} className={item}>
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
