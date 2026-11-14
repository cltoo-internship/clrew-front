import React, { forwardRef, InputHTMLAttributes, useId } from "react";

import { cva, type VariantProps } from "class-variance-authority";

import { Text } from "@/components/ui/textual";
import { cn } from "@/util/other-utils";

export const inputVariants = cva(
  "w-full appearance-none focus:outline-none disabled:cursor-not-allowed",
  {
    variants: {
      variant: {
        outline:
          "h-[50px] rounded-8 border border-[#cbd2d9] bg-white px-4 text-body-regular-15 text-gray-900 placeholder:text-gray-300 focus:border-gray-950 disabled:bg-gray-25 disabled:text-gray-400 aria-[invalid=true]:border-red-400",
        plain:
          "h-7 bg-transparent text-title-bold-20 tabular-nums text-gray-950 placeholder:text-gray-300",
        filled:
          "h-12 rounded-8 bg-gray-25 px-3.5 text-body-regular-15 placeholder:text-gray-400 focus:ring-2 focus:ring-gray-950 aria-[invalid=true]:ring-2 aria-[invalid=true]:ring-red-400",
        field:
          "h-12 rounded-12 bg-gray-25 px-3.5 text-body-regular-14 text-gray-950 placeholder:text-gray-400 focus:ring-2 focus:ring-gray-950 aria-[invalid=true]:ring-2 aria-[invalid=true]:ring-red-400",
      },
    },
    defaultVariants: { variant: "outline" },
  },
);

interface InputProps
  extends InputHTMLAttributes<HTMLInputElement>,
    VariantProps<typeof inputVariants> {
  containerClassName?: string;
  label?: string;
  error?: { message?: string };
  requiredTag?: boolean;
  rightElement?: React.ReactNode;
  rightExternalElement?: React.ReactNode;
  leftElement?: React.ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      variant,
      containerClassName,
      label,
      error,
      rightElement,
      rightExternalElement,
      className = "",
      requiredTag,
      leftElement,
      id,
      ...props
    },
    ref,
  ) => {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const errorId = `${inputId}-error`;

    return (
      <div className={cn("w-full", containerClassName)}>
        {label && (
          <label
            htmlFor={inputId}
            className={cn("block", variant === "field" ? "mb-1.5" : "mb-2")}
          >
            <Text
              size={variant === "field" ? "12_medium_150%" : "14_medium_150%"}
              className={variant === "field" ? "text-gray-600" : "text-gray-900"}
            >
              {label}
              {requiredTag && <span className="ml-0.5 text-red-500">*</span>}
            </Text>
          </label>
        )}
        <div className="relative flex w-full items-center">
          {leftElement && (
            <div className="absolute inset-y-0 left-0 flex items-center pl-4">
              {leftElement}
            </div>
          )}
          <input
            ref={ref}
            id={inputId}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? errorId : undefined}
            className={cn(
              inputVariants({ variant }),
              leftElement && "pl-10",
              rightElement && "pr-12",
              className,
            )}
            {...props}
          />
          {rightElement && (
            <div className="absolute inset-y-0 right-0 flex items-center pr-4">
              {rightElement}
            </div>
          )}
          {rightExternalElement && (
            <div className="ml-1 shrink-0 text-center align-middle">
              {rightExternalElement}
            </div>
          )}
        </div>
        {error && (
          <Text
            id={errorId}
            size="12_normal_150%"
            className="mt-1 text-red-400"
          >
            {error.message}
          </Text>
        )}
      </div>
    );
  },
);

Input.displayName = "Input";
