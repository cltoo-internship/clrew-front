"use client";

import * as Dialog from "@radix-ui/react-dialog";

import { Button } from "@/components/ui/button";
import { DialogOverlay } from "@/components/ui/dialog-overlay";

interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  children: React.ReactNode;
  cancelLabel: string;
  confirmLabel: string;
  onConfirm: () => void;
  destructive?: boolean;
  disabled?: boolean;
}

export const ConfirmDialog = ({
  open,
  onOpenChange,
  title,
  children,
  cancelLabel,
  confirmLabel,
  onConfirm,
  destructive = false,
  disabled = false,
}: ConfirmDialogProps) => (
  <Dialog.Root open={open} onOpenChange={onOpenChange}>
    <Dialog.Portal>
      <DialogOverlay />
      <Dialog.Content className="fixed inset-x-6 top-1/2 z-50 mx-auto max-w-sm -translate-y-1/2 rounded-16 bg-white p-5 data-[state=open]:animate-in data-[state=open]:fade-in-0">
        <Dialog.Title className="text-center text-title-bold-18">
          {title}
        </Dialog.Title>
        <Dialog.Description asChild>
          <div className="mt-3 text-body-regular-14 text-gray-600">
            {children}
          </div>
        </Dialog.Description>
        <div className="mt-5 grid grid-cols-2 gap-2">
          <Dialog.Close asChild>
            <Button variant="line" size="md" fontSize="16_bold">
              {cancelLabel}
            </Button>
          </Dialog.Close>
          <Button
            variant={destructive ? "destructive" : "ink"}
            size="md"
            fontSize="16_bold"
            disabled={disabled}
            onClick={onConfirm}
          >
            {confirmLabel}
          </Button>
        </div>
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>
);
