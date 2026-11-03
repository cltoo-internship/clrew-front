import { forwardRef, InputHTMLAttributes } from "react";

import { cn } from "@/util/other-utils";

export const Checkbox = forwardRef<
  HTMLInputElement,
  Omit<InputHTMLAttributes<HTMLInputElement>, "type">
>(({ className, ...props }, ref) => (
  <input
    ref={ref}
    type="checkbox"
    className={cn(
      "size-[18px] shrink-0 cursor-pointer appearance-none rounded-[3.6px] border border-gray-200 bg-white bg-center bg-no-repeat transition-colors checked:border-gray-950 checked:bg-gray-950 checked:bg-[url('/images/icons/check.svg')] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-40",
      className,
    )}
    {...props}
  />
));
Checkbox.displayName = "Checkbox";
