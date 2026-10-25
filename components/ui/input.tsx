import React, { forwardRef, InputHTMLAttributes } from "react";

import { type FieldError } from "react-hook-form";

import { cn } from "@/util/other-utils";

import { Text } from "@/components/ui/textual";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: FieldError;
  requiredTag?: boolean;
  rightElement?: React.ReactNode;
  rightExternalElement?: React.ReactNode;
  leftElement?: React.ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      error,
      rightElement,
      rightExternalElement,
      className = "",
      requiredTag,
      leftElement,
      ...props
    },
    ref,
  ) => {
    return (
      <div className="w-full">
        {label && (
          <label htmlFor={props.id} className="mb-1 block">
            <Text
              size="14_medium_150%"
              className="tracking-[-0.28px] text-gray-700"
            >
              {label}
              {requiredTag && <span className="ml-[2px] text-red-500">*</span>}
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
            data-error={!!error}
            className={cn(
              "w-full rounded-[12px] border border-gray-300 px-4 py-3 text-[16px] font-normal tracking-[-0.32px] focus:outline-none focus:ring-2 focus:ring-blue-400 disabled:cursor-not-allowed disabled:bg-gray-100 data-[error=true]:border-red-400",
              leftElement && "pl-10",
              className,
            )}
            style={{ WebkitAppearance: "none" }}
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
          <Text size="12_normal_150%" className="mt-1 text-red-400">
            {error.message}
          </Text>
        )}
      </div>
    );
  },
);

Input.displayName = "Input";
