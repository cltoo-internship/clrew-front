import { Check } from "lucide-react";
import { toast } from "sonner";

import { cn } from "@/util/other-utils";

const ACTION_TOAST_DURATION_MS = 3000;

// 화면 아래에 고정된 sonner 위치에서 하단 버튼 위까지 올리는 거리
const ACTION_TOAST_BOTTOM_PX = 84;

interface ActionToastOptions {
  tone: "success" | "error";
  title: string;
  description?: string;
}

// 하단 버튼 위에 뜨는 어두운 토스트 (V5-2, V6, V7)
export const showActionToast = ({
  tone,
  title,
  description,
}: ActionToastOptions) =>
  toast.custom(
    () => (
      <div
        className={cn(
          "flex items-center gap-2.5 rounded-12 bg-gray-950 py-3.5 pl-3.5 pr-4 shadow-[0_6px_16px_0_rgba(0,0,0,0.2)]",
          description ? "mx-1" : "mx-auto w-fit",
        )}
      >
        <span
          className={cn(
            "grid size-5 shrink-0 place-items-center rounded-full text-[12px] font-bold leading-none",
            tone === "success"
              ? "bg-brand-500 text-[#173404]"
              : "bg-red-500 text-white",
          )}
        >
          {tone === "success" ? <Check size={12} strokeWidth={3} /> : "!"}
        </span>
        <div className="min-w-0 flex-1 leading-[1.35]">
          <p className="text-[14px] font-bold text-white">{title}</p>
          {description && (
            <p className="mt-px text-[12px] text-gray-200">{description}</p>
          )}
        </div>
      </div>
    ),
    {
      duration: ACTION_TOAST_DURATION_MS,
      style: { bottom: ACTION_TOAST_BOTTOM_PX },
    },
  );

export const dismissActionToast = (toastId: string | number) =>
  toast.dismiss(toastId);
