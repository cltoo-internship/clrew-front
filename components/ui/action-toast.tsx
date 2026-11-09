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
  duration?: number;
  // 누르면 바로 닫는다 (E2-1 게시글 등록 완료)
  dismissOnTap?: boolean;
}

// 하단 버튼 위에 뜨는 어두운 토스트 (V5-2, V6, V7, E2-1)
export const showActionToast = ({
  tone,
  title,
  description,
  duration = ACTION_TOAST_DURATION_MS,
  dismissOnTap = false,
}: ActionToastOptions) =>
  toast.custom(
    id => {
      const className = cn(
        "flex items-center gap-2.5 rounded-12 bg-gray-950 py-3.5 pl-3.5 pr-4 text-left shadow-[0_6px_16px_0_rgba(0,0,0,0.2)]",
        description ? "mx-1" : "mx-auto w-fit",
      );
      const content = (
        <>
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
          {/* 버튼 안에도 들어가므로 div · p 대신 block span 을 쓴다 */}
          <span className="block min-w-0 flex-1 leading-[1.35]">
            <span className="block text-[14px] font-bold text-white">
              {title}
            </span>
            {description && (
              <span className="mt-px block text-[12px] text-gray-200">
                {description}
              </span>
            )}
          </span>
        </>
      );

      // 눌러서 닫을 수 있으면 키보드로도 닫히게 버튼으로 그린다
      return dismissOnTap ? (
        <button
          type="button"
          onClick={() => toast.dismiss(id)}
          className={className}
        >
          {content}
        </button>
      ) : (
        <div className={className}>{content}</div>
      );
    },
    {
      duration,
      style: { bottom: ACTION_TOAST_BOTTOM_PX },
    },
  );

export const dismissActionToast = (toastId: string | number) =>
  toast.dismiss(toastId);
