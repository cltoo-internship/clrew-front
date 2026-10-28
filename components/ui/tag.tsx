import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/util/other-utils";

const tagVariants = cva(
  "inline-flex h-[22px] items-center gap-[3px] whitespace-nowrap rounded-4 px-[7px] text-label-semibold-12",
  {
    variants: {
      tone: {
        gray: "bg-gray-50 text-gray-700",
        blue: "bg-blue-100 text-blue-700",
        purple: "bg-purple-50 text-purple-600",
        ink: "bg-gray-950 text-brand-500",
        neon: "bg-brand-500 text-gray-950",
      },
    },
    defaultVariants: { tone: "gray" },
  },
);

export type TagTone = NonNullable<VariantProps<typeof tagVariants>["tone"]>;

interface TagProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof tagVariants> {}

export const Tag = ({ className, tone, ...props }: TagProps) => (
  <span className={cn(tagVariants({ tone }), className)} {...props} />
);
