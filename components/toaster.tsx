"use client";

import { Icons } from "@/components/icons";
import {
  Toast,
  ToastClose,
  ToastDescription,
  ToastProvider,
  ToastTitle,
  ToastViewport,
} from "@/components/ui/toast";
import { useToast } from "@/hooks/use-toast";

export function Toaster() {
  const { toasts } = useToast();

  return (
    <ToastProvider>
      {toasts.map(function ({
        id,
        title,
        description,
        action,
        variant,
        showClose = true,
        ...props
      }) {
        return (
          <Toast
            key={id}
            {...props}
            variant={variant}
            className="flex w-full max-w-sm flex-row"
          >
            {variant === "warning" ? (
              // 밝은 amber 배경(bg-yellow-50)에서는 흰 원 아이콘이 묻히므로, currentColor 기반 아이콘을 amber 톤 배지에 올린다
              <div className="mr-3 flex size-6 shrink-0 items-center justify-center rounded-full bg-yellow-100">
                <Icons.exclamationFill size={16} className="text-yellow-700" />
              </div>
            ) : (
              <div className="mr-3 flex size-6 items-center justify-center">
                <Icons.exclamationFillWhite />
              </div>
            )}

            <div className={`flex-1 ${showClose ? "pr-8" : ""}`}>
              {title && <ToastTitle>{title}</ToastTitle>}
              {description && (
                <ToastDescription>{description}</ToastDescription>
              )}
            </div>
            {action}
            {showClose && <ToastClose />}
          </Toast>
        );
      })}
      <ToastViewport />
    </ToastProvider>
  );
}
