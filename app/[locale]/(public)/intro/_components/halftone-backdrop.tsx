import { useRef } from "react";

import { useHalftoneStreaks } from "@/hooks/use-halftone-streaks";
import { cn } from "@/util/other-utils";

// O1 배경: 검정 바탕 위쪽에만 오른쪽으로 달려가는 연두색 도트 줄무늬를 두고(헤더 로고와 아래 문구를 가리지 않게) 오른쪽 아래에 연두색 빛을 둔다
export const HalftoneBackdrop = ({
  paused,
  className,
}: {
  paused: boolean;
  className?: string;
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useHalftoneStreaks(canvasRef, paused);

  return (
    <div
      aria-hidden
      className={cn("pointer-events-none overflow-hidden bg-black", className)}
    >
      <canvas
        ref={canvasRef}
        className="absolute inset-x-0 top-0 h-[46%] w-full [mask-image:linear-gradient(to_bottom,transparent_40px,black_80px,black_65%,transparent)]"
      />
      <div className="absolute -bottom-1/4 -right-1/4 size-3/4 rounded-full bg-brand-500/50 blur-[90px]" />
      <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/60" />
    </div>
  );
};
