import { forwardRef, TextareaHTMLAttributes } from "react";

import { inputVariants } from "@/components/ui/input";
import { cn } from "@/util/other-utils";

export const Textarea = forwardRef<
  HTMLTextAreaElement,
  TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      inputVariants({ variant: "filled" }),
      "block h-auto min-h-40 resize-none py-3 leading-relaxed",
      className,
    )}
    {...props}
  />
));
Textarea.displayName = "Textarea";
