import { forwardRef, InputHTMLAttributes } from "react";

import { cn } from "@/util/other-utils";

export const Checkbox = forwardRef<
  HTMLInputElement,
  Omit<InputHTMLAttributes<HTMLInputElement>, "type">
>(({ className, ...props }, ref) => (
  <input
    ref={ref}
    type="checkbox"
    className={cn("size-5 shrink-0 accent-gray-950", className)}
    {...props}
  />
));
Checkbox.displayName = "Checkbox";
