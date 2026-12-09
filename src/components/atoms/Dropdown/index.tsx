import { Select } from "@base-ui/react/select";
import { Check, ChevronDown } from "lucide-react";
import type { Ref } from "react";

import { cn } from "@src/lib/utils";

export type DropdownOption = { value: string; label: string };

type DropdownProps = {
  options: DropdownOption[];
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  placeholder: string;
  disabled?: boolean | undefined;
  invalid?: boolean;
  triggerRef?: Ref<HTMLButtonElement>;
  labelledBy?: string;
  describedBy?: string | undefined;
  required?: boolean;
};

// Select de escolha única com lista suspensa estilizada (Base UI), no lugar do <select> nativo.
export const Dropdown = ({
  options,
  value,
  onChange,
  onBlur,
  placeholder,
  disabled,
  invalid,
  triggerRef,
  labelledBy,
  describedBy,
  required,
}: DropdownProps) => {
  const selected = options.find((option) => option.value === value);

  return (
    <Select.Root
      items={options}
      value={selected ? selected.value : null}
      onValueChange={(next) => onChange(next ?? "")}
      disabled={disabled}
    >
      <Select.Trigger
        ref={triggerRef}
        onBlur={onBlur}
        aria-labelledby={labelledBy}
        aria-describedby={describedBy}
        aria-invalid={invalid || undefined}
        aria-required={required || undefined}
        className={cn(
          "flex h-13 w-full items-center justify-between gap-3 rounded-xl border border-border bg-card px-4 text-left text-base text-foreground outline-none",
          "transition-colors duration-300 hover:border-foreground/30 focus-visible:border-foreground/60 data-popup-open:border-foreground/60",
          "disabled:cursor-not-allowed disabled:opacity-60",
          invalid && "border-destructive bg-destructive/5 hover:border-destructive",
        )}
      >
        <span className={cn("line-clamp-1 flex-1", !selected && "text-graphite-400")}>
          {selected ? selected.label : placeholder}
        </span>
        <ChevronDown
          aria-hidden="true"
          className="size-4 shrink-0 text-graphite-500 transition-transform duration-300 in-data-popup-open:rotate-180"
        />
      </Select.Trigger>
      <Select.Portal>
        <Select.Positioner
          sideOffset={6}
          alignItemWithTrigger={false}
          className="isolate z-50 outline-none"
        >
          <Select.Popup className="max-h-[min(20rem,var(--available-height))] w-(--anchor-width) origin-(--transform-origin) overflow-y-auto overscroll-contain rounded-xl border border-border bg-card p-1 text-foreground shadow-lg outline-none transition-[opacity,scale] duration-150 data-ending-style:scale-98 data-ending-style:opacity-0 data-starting-style:scale-98 data-starting-style:opacity-0">
            <Select.List>
              {options.map((option) => (
                <Select.Item
                  key={option.value}
                  value={option.value}
                  className="relative flex cursor-default items-center rounded-lg py-2.5 pr-10 pl-3 text-[15px] leading-snug outline-none select-none data-highlighted:bg-graphite-100 data-selected:font-medium"
                >
                  <Select.ItemText>{option.label}</Select.ItemText>
                  <Select.ItemIndicator className="absolute right-3 flex">
                    <Check aria-hidden="true" className="size-4" />
                  </Select.ItemIndicator>
                </Select.Item>
              ))}
            </Select.List>
          </Select.Popup>
        </Select.Positioner>
      </Select.Portal>
    </Select.Root>
  );
};
