import { Select as BaseSelect } from "@base-ui/react/select";
import { cx } from "./cx";
import styles from "./select.module.css";

export type SelectOption = { value: string; label: string };
export type SelectProps = { options: readonly SelectOption[]; defaultValue?: string; placeholder?: string; className?: string };

export function Select({ options, defaultValue, placeholder, className }: SelectProps) {
  return (
    <BaseSelect.Root items={options} defaultValue={defaultValue ?? null}>
      <BaseSelect.Trigger data-testid="select-trigger" className={cx(styles.trigger, className)}>
        <BaseSelect.Value placeholder={placeholder} />
        <BaseSelect.Icon>▾</BaseSelect.Icon>
      </BaseSelect.Trigger>
      <BaseSelect.Portal>
        <BaseSelect.Positioner sideOffset={4}>
          <BaseSelect.Popup className={styles.popup}>
            <BaseSelect.List>
              {options.map((o) => (
                <BaseSelect.Item key={o.value} value={o.value} className={styles.item}>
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
