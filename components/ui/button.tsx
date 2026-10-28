import { forwardRef } from "react";

import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import {
  DEFAULT_TEXT_SIZE_VARIANTS,
  TEXT_SIZE_VARIANTS,
} from "@/components/ui/textual";
import { cn } from "@/util/other-utils";

/*
 * 공통 버튼. 새 버튼 스타일이 필요하면 여기 variant 를 추가하고, 페이지에서 <button> 을 직접 만들지 않는다.
 * 색은 tailwind.config.ts 의 토큰(blue/gray/black/white...)만 쓴다. 배경/글자 대비(검정 배경 + 검정 글자)를 항상 확인.
 */
const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md px-10 py-5 outline-none ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-400",
  {
    variants: {
      variant: {
        primary: "bg-blue-600 text-white hover:bg-blue-700",
        "primary-outline":
          "border border-solid border-blue-600 px-6 text-blue-600 hover:bg-blue-50",
        black: "bg-black text-white hover:bg-gray-600",
        outline:
          "border border-black text-black hover:border-gray-600 hover:text-gray-600",
        gray: "border border-gray-300 text-gray-400",
        solid: "bg-gray-50 text-gray-600",
        destructive: "bg-red-500 text-white hover:bg-red-600",
        ghost: "",
        ink: "bg-gray-950 text-white hover:bg-gray-800",
        neon: "bg-brand-500 text-gray-950 hover:bg-brand-400",
        secondary: "bg-gray-50 text-gray-950 hover:bg-gray-100",
        line: "border border-gray-200 bg-white text-gray-950 hover:bg-gray-25",
      },
      size: {
        default: "",
        lg: "h-14 w-full rounded-8 px-4 py-0",
        md: "h-12 w-full rounded-8 px-4 py-0",
        sm: "h-9 rounded-full px-3.5 py-0",
      },
      fontSize: TEXT_SIZE_VARIANTS,
    },
    defaultVariants: {
      variant: "black",
      size: "default",
      fontSize: DEFAULT_TEXT_SIZE_VARIANTS,
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  iconLeft?: React.ReactNode;
  iconRight?: React.ReactNode;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant,
      size,
      fontSize,
      asChild = false,
      iconLeft,
      iconRight,
      children,
      ...props
    },
    ref,
  ) => {
    const Comp = asChild ? Slot : "button";
    // Slot 은 자식이 정확히 하나여야 해서 asChild 일 때는 아이콘 없이 자식만 넘긴다
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, fontSize, className }))}
        ref={ref}
        {...props}
      >
        {asChild ? (
          children
        ) : (
          <>
            {iconLeft}
            {children}
            {iconRight}
          </>
        )}
      </Comp>
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
