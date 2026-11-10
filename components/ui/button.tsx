import { forwardRef } from "react";

import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import {
  DEFAULT_TEXT_SIZE_VARIANTS,
  TEXT_SIZE_VARIANTS,
} from "@/components/ui/textual";
import { cn } from "@/util/other-utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-400 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary: "bg-blue-600 text-white hover:bg-blue-700",
        "primary-outline":
          "border border-solid border-blue-600 text-blue-600 hover:bg-blue-50",
        black: "bg-gray-950 text-white hover:bg-gray-800",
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
        option:
          "justify-start gap-3 whitespace-normal rounded-12 border border-gray-100 bg-white text-left text-gray-950 disabled:bg-gray-25 disabled:text-gray-400 aria-checked:border-brand-500 aria-checked:bg-brand-50",
      },
      size: {
        default: "px-10 py-5",
        lg: "h-14 w-full rounded-6 px-4",
        // 화면 하단 고정 CTA (BottomActionBar 안의 52px 버튼)
        cta: "h-[52px] w-full rounded-12 px-4",
        md: "h-12 w-full rounded-6 px-4",
        sm: "h-8 rounded-6 px-3",
        row: "h-12 w-full justify-start rounded-none text-left",
        tile: "flex-col gap-1 rounded-8",
        icon: "size-11 rounded-full",
        "icon-sm": "size-8 rounded-full",
        "icon-xs": "size-5 rounded-full",
      },
      fontSize: TEXT_SIZE_VARIANTS,
    },
    compoundVariants: [
      { variant: "primary-outline", size: "default", className: "px-6" },
      { variant: "option", size: "default", className: "px-3.5 py-3" },
    ],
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
      type,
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
        type={asChild ? type : type ?? "button"}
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
