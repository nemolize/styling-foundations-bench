import { Select as ShadSelect, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export type SelectOption = { value: string; label: string };
export type SelectProps = { options: readonly SelectOption[]; defaultValue?: string; placeholder?: string; className?: string };

export function Select({ options, defaultValue, placeholder, className }: SelectProps) {
  return (
    <ShadSelect defaultValue={defaultValue}>
      <SelectTrigger data-testid="select-trigger" className={className}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </ShadSelect>
  );
}
