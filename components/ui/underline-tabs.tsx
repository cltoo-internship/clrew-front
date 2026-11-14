import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/util/other-utils";

// md: 커뮤니티 · 이벤트 상세 탭, sm: 내 커뮤니티 활동(M1-1) 탭
const tabVariants = cva(
  "flex flex-1 items-center justify-center whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
  {
    variants: {
      size: {
        md: "h-12 border-b-2 border-[#e5e5e5] text-title-semibold-17 text-[#c2c2c2] aria-selected:border-[#111] aria-selected:text-[#111]",
        sm: "h-[46px] border-b border-gray-200 pt-1 text-[14px] font-medium leading-normal text-gray-500 aria-selected:border-b-2 aria-selected:border-black aria-selected:font-bold aria-selected:text-black",
      },
    },
    defaultVariants: { size: "md" },
  },
);

interface UnderlineTabsProps<T extends string>
  extends VariantProps<typeof tabVariants> {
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
  size,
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
      className={cn("flex bg-white px-5", className)}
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
            className={tabVariants({ size })}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
};
