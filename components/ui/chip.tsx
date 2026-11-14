import { forwardRef } from "react";

import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/util/other-utils";

const chipVariants = cva(
  "inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-40",
  {
    variants: {
      variant: {
        filled: "border border-gray-200 bg-white text-gray-700",
        outline: "border border-gray-200 bg-white text-gray-700",
        dark: "border border-gray-700 text-white",
        cheer:
          "border border-transparent bg-gray-25 tabular-nums text-gray-700",
        cheerOverlay: "border border-transparent tabular-nums text-white",
        soft: "rounded-16 bg-gray-25 text-gray-600",
        keyword:
          "rounded-16 border border-transparent bg-gray-25 px-3.5 py-[9px] text-label-medium-14 text-gray-600",
        // 커뮤니티 탭 필터 줄(E5): 말머리 칩 / 맨 앞 이벤트 범위 드롭다운 칩
        filter:
          "border border-transparent bg-[#f4f4f4] px-3 py-[7px] text-[13px] leading-normal text-[#6b6c66]",
        dropdown:
          "border border-transparent bg-gray-950 py-[7px] pl-3.5 pr-3 text-[13px] font-bold leading-normal text-brand-500",
      },
      size: {
        md: "h-[33px] px-3.5 text-label-semibold-15",
        sm: "h-8 px-3 text-label-semibold-12",
        xs: "h-7 px-2.5 text-label-semibold-13",
        reaction: "h-[33px] px-2.5 text-body-medium-12",
        reactionSm: "h-[26px] gap-[3px] pl-[7px] pr-2 text-[11px] font-bold",
      },
      selected: {
        true: "border-transparent bg-gray-800 font-semibold text-white",
      },
    },
    compoundVariants: [
      {
        variant: "dark",
        selected: true,
        className: "border-white bg-white text-gray-950",
      },
      {
        variant: "soft",
        className: "text-label-medium-14",
      },
      {
        variant: "soft",
        selected: true,
        className: "bg-gray-950 font-bold text-white",
      },
      {
        variant: "filter",
        selected: true,
        className: "bg-gray-950 font-medium text-white",
      },
      {
        variant: "keyword",
        selected: true,
        className: "border-brand-500 bg-brand-50 font-bold text-gray-950",
      },
      {
        variant: "cheer",
        selected: true,
        className: "border-brand-500 bg-brand-50 font-medium text-gray-700",
      },
      {
        variant: "cheerOverlay",
        selected: true,
        className:
          "border-brand-500 bg-[rgba(118,255,20,0.25)] font-bold text-brand-500",
      },
    ],
    defaultVariants: { variant: "filled", size: "md" },
  },
);

interface ChipProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof chipVariants> {}

const Chip = forwardRef<HTMLButtonElement, ChipProps>(
  ({ className, variant, size, selected, ...props }, ref) => (
    <button
      ref={ref}
      type="button"
      aria-pressed={selected ?? undefined}
      className={cn(chipVariants({ variant, size, selected }), className)}
      {...props}
    />
  ),
);
Chip.displayName = "Chip";

export { Chip, chipVariants };
