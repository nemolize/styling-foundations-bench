import { Select as BaseSelect } from "@base-ui/react/select";
import { cn } from "./cn";

export type SelectOption = { value: string; label: string };
export type SelectProps = { options: readonly SelectOption[]; defaultValue?: string; placeholder?: string; className?: string };

export function Select({ options, defaultValue, placeholder, className }: SelectProps) {
  return (
    <BaseSelect.Root items={options} defaultValue={defaultValue ?? null}>
      <BaseSelect.Trigger
        data-testid="select-trigger"
        className={cn("inline-flex min-w-40 items-center justify-between gap-2 rounded-md border border-line bg-surface px-3 py-2 text-base text-ink outline-none hover:bg-surface-hover focus-visible:ring-2 focus-visible:ring-fill", className)}
      >
        <BaseSelect.Value placeholder={placeholder} />
        <BaseSelect.Icon>▾</BaseSelect.Icon>
      </BaseSelect.Trigger>
      <BaseSelect.Portal>
        <BaseSelect.Positioner sideOffset={4}>
          <BaseSelect.Popup className="min-w-(--anchor-width) rounded-md border border-line bg-surface py-1 shadow-lg">
            <BaseSelect.List>
              {options.map((o) => (
                <BaseSelect.Item key={o.value} value={o.value} className="flex cursor-default items-center gap-2 px-3 py-2 text-base text-ink outline-none data-highlighted:bg-surface-hover">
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
