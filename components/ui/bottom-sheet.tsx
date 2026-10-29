"use client";

import { forwardRef } from "react";

import * as Dialog from "@radix-ui/react-dialog";

import { DialogOverlay } from "@/components/ui/dialog-overlay";
import { cn } from "@/util/other-utils";

const BottomSheet = Dialog.Root;
const BottomSheetTrigger = Dialog.Trigger;
const BottomSheetClose = Dialog.Close;
const BottomSheetTitle = Dialog.Title;
const BottomSheetDescription = Dialog.Description;

const BottomSheetContent = forwardRef<
  React.ElementRef<typeof Dialog.Content>,
  React.ComponentPropsWithoutRef<typeof Dialog.Content>
>(({ className, children, ...props }, ref) => (
  <Dialog.Portal>
    <DialogOverlay />
    <Dialog.Content
      ref={ref}
      className={cn(
        "fixed inset-x-0 bottom-0 z-50 mx-auto w-full max-w-app rounded-t-24 bg-white px-5 pb-10 pt-2 data-[state=open]:animate-in data-[state=open]:slide-in-from-bottom",
        className,
      )}
      {...props}
    >
      <div
        aria-hidden="true"
        className="mx-auto my-2 h-1.5 w-9 rounded-full bg-gray-200"
      />
      {children}
    </Dialog.Content>
  </Dialog.Portal>
));
BottomSheetContent.displayName = "BottomSheetContent";

export {
  BottomSheet,
  BottomSheetClose,
  BottomSheetContent,
  BottomSheetDescription,
  BottomSheetTitle,
  BottomSheetTrigger,
};
