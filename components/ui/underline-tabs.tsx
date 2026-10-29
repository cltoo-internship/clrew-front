import { cn } from "@/util/other-utils";

interface UnderlineTabsProps<T extends string> {
  tabs: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
}

const KEY_OFFSETS: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1 };

export const UnderlineTabs = <T extends string>({
  tabs,
  value,
  onChange,
  className,
}: UnderlineTabsProps<T>) => {
  const moveFocus = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const offset = KEY_OFFSETS[event.key];
    if (!offset) return;
    event.preventDefault();
    const index = tabs.findIndex(tab => tab.value === value);
    const next = tabs[(index + offset + tabs.length) % tabs.length];
    onChange(next.value);
    event.currentTarget
      .querySelector<HTMLButtonElement>(`[data-value="${next.value}"]`)
      ?.focus();
  };

  return (
    <div
      role="tablist"
      onKeyDown={moveFocus}
      className={cn("flex border-b border-gray-100 bg-white px-5", className)}
    >
      {tabs.map(tab => {
        const selected = tab.value === value;
        return (
          <button
            key={tab.value}
            type="button"
            role="tab"
            data-value={tab.value}
            aria-selected={selected}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(tab.value)}
            className={cn(
              "relative flex h-11 flex-1 items-center justify-center whitespace-nowrap text-label-semibold-15 text-gray-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
              selected &&
                "text-gray-950 after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:bg-gray-950",
            )}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
};
