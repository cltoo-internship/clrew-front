import { cn } from "@/util/other-utils";

interface UnderlineTabsProps<T extends string> {
  tabs: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
}

export const UnderlineTabs = <T extends string>({
  tabs,
  value,
  onChange,
  className,
}: UnderlineTabsProps<T>) => (
  <div
    role="tablist"
    className={cn(
      "flex gap-5 border-b border-gray-100 bg-white px-5",
      className,
    )}
  >
    {tabs.map(tab => {
      const selected = tab.value === value;
      return (
        <button
          key={tab.value}
          type="button"
          role="tab"
          aria-selected={selected}
          onClick={() => onChange(tab.value)}
          className={cn(
            "relative flex h-11 items-center whitespace-nowrap text-label-semibold-15 text-gray-300",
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
