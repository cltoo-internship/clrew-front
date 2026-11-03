import { forwardRef } from "react";

import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/util/other-utils";

// 피그마 기준: 내용 카드(챌린지 목표 · 후기 유도 · 개인화)는 16px, 안내 · 정보 박스는 12px
const cardVariants = cva("", {
  variants: {
    tone: {
      dark: "bg-gray-950 text-white",
      brand: "bg-brand-500 text-gray-950",
      soft: "bg-gray-25",
      tint: "bg-brand-50",
      outline: "border border-gray-100 bg-white",
    },
    radius: {
      "16": "rounded-16",
      "12": "rounded-12",
    },
    padding: {
      none: "",
      sm: "px-4 py-3",
      md: "p-4",
      lg: "p-5",
    },
  },
  defaultVariants: { tone: "soft", radius: "16", padding: "lg" },
});

interface CardProps
  extends React.HTMLAttributes<HTMLElement>,
    VariantProps<typeof cardVariants> {
  asChild?: boolean;
}

// 기본은 div. section · dl · Link 처럼 다른 요소가 필요하면 asChild 로 감싼다
const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ className, tone, radius, padding, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "div";
    return (
      <Comp
        ref={ref}
        className={cn(cardVariants({ tone, radius, padding }), className)}
        {...props}
      />
    );
  },
);
Card.displayName = "Card";

export { Card, cardVariants };
