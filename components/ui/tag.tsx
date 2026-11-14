import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/util/other-utils";

const tagVariants = cva(
  "inline-flex h-6 items-center gap-0.5 whitespace-nowrap rounded-4 px-2 text-label-semibold-12",
  {
    variants: {
      tone: {
        gray: "bg-gray-50 text-gray-700",
        blue: "bg-blue-100 text-blue-700",
        purple: "bg-purple-50 text-purple-600",
        ink: "bg-gray-950 text-brand-500",
        neon: "bg-brand-500 text-gray-950",
        lime: "bg-brand-50 text-gray-800",
        muted: "bg-gray-100 text-gray-700",
      },
      // sm: 게시글 말머리(E1 · E2), 11px
      size: {
        md: "",
        sm: "h-auto px-2 py-0.5 text-[11px] font-medium leading-normal",
        // pill: 주차 인증 n/3 (M1 · M1-2-1), 11px bold
        pill: "h-auto rounded-[10px] px-2 py-[3px] text-[11px] font-bold leading-normal",
      },
    },
    defaultVariants: { tone: "gray", size: "md" },
  },
);

export type TagTone = NonNullable<VariantProps<typeof tagVariants>["tone"]>;

interface TagProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof tagVariants> {}

export const Tag = ({ className, tone, size, ...props }: TagProps) => (
  <span className={cn(tagVariants({ tone, size }), className)} {...props} />
);
