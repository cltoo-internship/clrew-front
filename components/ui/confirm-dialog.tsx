"use client";

import * as Dialog from "@radix-ui/react-dialog";

import { Button } from "@/components/ui/button";
import { DialogOverlay } from "@/components/ui/dialog-overlay";

// 버튼의 rounded-12 는 cn 이 Button 의 rounded-md 를 지우지 못해 적용되지 않으므로 값으로 쓴다
interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  children: React.ReactNode;
  cancelLabel: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel?: () => void;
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
  onCancel,
  destructive = false,
  disabled = false,
}: ConfirmDialogProps) => (
  <Dialog.Root open={open} onOpenChange={onOpenChange}>
    <Dialog.Portal>
      <DialogOverlay />
      <Dialog.Content className="fixed inset-x-9 top-1/2 z-50 mx-auto max-w-[318px] -translate-y-1/2 rounded-24 bg-white px-6 pb-6 pt-7 data-[state=open]:animate-in data-[state=open]:fade-in-0">
        <Dialog.Title className="text-center text-title-bold-18">
          {title}
        </Dialog.Title>
        <Dialog.Description asChild>
          <div className="mt-2.5 text-body-regular-14 text-gray-600">
            {children}
          </div>
        </Dialog.Description>
        <div className="mt-7 grid grid-cols-2 gap-2">
          <Dialog.Close asChild>
            <Button
              variant="secondary"
              size="md"
              fontSize={null}
              className="rounded-12 text-[15px] font-bold text-gray-700"
              onClick={onCancel}
            >
              {cancelLabel}
            </Button>
          </Dialog.Close>
          <Button
            variant={destructive ? "destructive" : "ink"}
            size="md"
            fontSize={null}
            className="rounded-12 text-[15px] font-bold"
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
