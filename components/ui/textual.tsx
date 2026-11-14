import * as React from "react";

import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/util/other-utils";

export const TEXT_SIZE_VARIANTS = {
  "100_extrabold_140%": "text-[100px] font-extrabold leading-[140%]",
  "56_extrabold": "text-[56px] font-extrabold",
  "48_extrabold": "text-[48px] font-extrabold",
  "40_bold": "text-[40px] font-bold",
  "36_bold_140%": "text-[36px] font-bold leading-[140%]",
  "30_extrabold": "text-[30px] font-extrabold",
  "30_bold": "text-[30px] font-bold",
  "26_bold_140%": "text-[26px] font-bold leading-[140%]",
  "24_bold": "text-[24px] font-bold",
  "24_extrabold": "text-[24px] font-extrabold",
  "20_bold": "text-[20px] font-bold",
  "20_bold_to_30": "text-[20px] tablet:text-[30px] font-bold",
  "20_medium": "text-[20px] font-medium",
  "18_bold": "text-[18px] font-bold",
  "18_medium": "text-[18px] font-medium",
  "16_extrabold": "text-[16px] font-extrabold",
  "16_bold": "text-[16px] font-bold",
  "16_medium_150%": "text-[16px] font-medium leading-[150%]",
  "16_medium": "text-[16px] font-medium",
  "16_normal": "text-[16px] font-normal",
  "16_bold_to_20": "text-[16px] tablet:text-[20px] font-bold",
  "14_bold": "text-[14px] font-bold",
  "14_medium": "text-[14px] font-medium",
  "14_medium_150%": "text-[14px] font-medium leading-[150%]",
  "14_normal_150%": "text-[14px] font-normal leading-[150%]",
  "14_normal": "text-[14px] font-normal",
  "11_bold": "text-[11px] font-bold",
  "12_bold": "text-[12px] font-bold",
  "12_bold_mobile_11": "text-[11px] font-bold mobile:text-[12px]",
  "12_bold_to_16": "text-[12px] tablet:text-[16px] font-bold",
  "12_normal_to_16": "text-[12px] tablet:text-[16px] font-normal",
  "12_medium_150%": "text-[12px] font-medium leading-[150%]",
  "12_normal_150%": "text-[12px] font-normal leading-[150%]",
  "12_normal": "text-[12px] font-normal",
};

export const DEFAULT_TEXT_SIZE_VARIANTS = "16_bold";

const textVariants = cva("select-none tracking-[-.02em] transition-colors", {
  variants: {
    size: TEXT_SIZE_VARIANTS,
  },
  defaultVariants: {
    size: DEFAULT_TEXT_SIZE_VARIANTS,
  },
});

type CombinedProps = React.HTMLAttributes<HTMLElement> &
  VariantProps<typeof textVariants>;

export interface TypographyProps extends CombinedProps {
  as?: React.ElementType;
}

const Text = React.forwardRef<HTMLElement, TypographyProps>(
  ({ className, size, as, ...props }, ref) => {
    const Comp = as || "p";

    return (
      <Comp
        className={cn(textVariants({ size, className }))}
        ref={ref}
        {...props}
      />
    );
  },
);
Text.displayName = "Text";

export { Text, textVariants };
