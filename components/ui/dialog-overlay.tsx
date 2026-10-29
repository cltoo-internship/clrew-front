"use client";

import { forwardRef } from "react";

import * as Dialog from "@radix-ui/react-dialog";

import { cn } from "@/util/other-utils";

export const DialogOverlay = forwardRef<
  React.ElementRef<typeof Dialog.Overlay>,
  React.ComponentPropsWithoutRef<typeof Dialog.Overlay>
>(({ className, ...props }, ref) => (
  <Dialog.Overlay
    ref={ref}
    className={cn(
      "fixed inset-0 z-40 bg-[rgba(2,2,2,0.45)] data-[state=open]:animate-in data-[state=open]:fade-in-0",
      className,
    )}
    {...props}
  />
));
DialogOverlay.displayName = Dialog.Overlay.displayName;
