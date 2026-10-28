import { forwardRef } from "react";

import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/util/other-utils";

const chipVariants = cva(
  "inline-flex h-[34px] shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-3.5 text-label-medium-14 transition-colors disabled:cursor-not-allowed disabled:opacity-40",
  {
    variants: {
      variant: {
        filled: "bg-gray-50 text-gray-800",
        outline: "border border-gray-200 bg-white text-gray-800",
      },
      selected: {
        true: "border-transparent bg-gray-800 font-semibold text-white",
        false: "",
      },
    },
    defaultVariants: { variant: "filled", selected: false },
  },
);

interface ChipProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof chipVariants> {}

const Chip = forwardRef<HTMLButtonElement, ChipProps>(
  ({ className, variant, selected, ...props }, ref) => (
    <button
      ref={ref}
      type="button"
      aria-pressed={!!selected}
      className={cn(chipVariants({ variant, selected }), className)}
      {...props}
    />
  ),
);
Chip.displayName = "Chip";

export { Chip };
