import type { ToastProps } from "@/components/ui/toast";

const FLASH_TOAST_SESSION_KEY = "flash-toast";

export interface FlashToastPayload {
  title: string;
  description?: string;
  variant?: ToastProps["variant"];
  showClose?: boolean;
}

export const saveFlashToastToSession = (payload: FlashToastPayload): void => {
  if (typeof window === "undefined") return;

  sessionStorage.setItem(FLASH_TOAST_SESSION_KEY, JSON.stringify(payload));
};

export const getFlashToastFromSession = (): FlashToastPayload | null => {
  if (typeof window === "undefined") return null;

  const raw = sessionStorage.getItem(FLASH_TOAST_SESSION_KEY);
  if (!raw) return null;

  try {
    return JSON.parse(raw) as FlashToastPayload;
  } catch (error) {
    console.error("Error parsing flash toast from sessionStorage:", error);
    sessionStorage.removeItem(FLASH_TOAST_SESSION_KEY);
    return null;
  }
};

export const removeFlashToastFromSession = (): void => {
  if (typeof window === "undefined") return;

  sessionStorage.removeItem(FLASH_TOAST_SESSION_KEY);
};

export const getAndRemoveFlashToastFromSession =
  (): FlashToastPayload | null => {
    const payload = getFlashToastFromSession();
    removeFlashToastFromSession();
    return payload;
  };
