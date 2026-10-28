import * as React from "react";

import { cn } from "@/util/other-utils";

type IconProps = React.SVGProps<SVGSVGElement> & { size?: number };

const stadiumPath = (cx: number, cy: number, length: number, r: number) =>
  `M ${cx} ${cy + r} H ${cx + length / 2} A ${r} ${r} 0 0 0 ${
    cx + length / 2
  } ${cy - r} H ${cx - length / 2} A ${r} ${r} 0 0 0 ${cx - length / 2} ${
    cy + r
  } Z`;

const TRACK_RING_RADII = [28, 24, 20, 16];

/*
 * 프로젝트 공통 SVG 아이콘 모음. 새 SVG 는 여기에 추가하고 컴포넌트 안에 <svg> 를 직접 쓰지 않는다.
 * 색은 currentColor 를 써서 부모의 text-* 색을 따르게 한다. 범용 아이콘은 lucide-react 를 먼저 찾아본다.
 */
export const Icons = {
  logo: ({ size = 20, className, ...props }: IconProps) => (
    <svg
      width={size * 1.6}
      height={size}
      viewBox="0 0 32 20"
      aria-hidden="true"
      className={cn("shrink-0", className)}
      {...props}
    >
      <path
        d={stadiumPath(16, 10, 14, 7.5)}
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
      />
      <path
        d={stadiumPath(16, 10, 14, 7.5)}
        pathLength={100}
        fill="none"
        className="stroke-brand-500"
        strokeWidth="3"
        strokeLinecap="round"
        strokeDasharray="0 62 30 100"
      />
    </svg>
  ),
  // 인증카드 트랙. progress(0~1) 만큼 바깥 레인을 accent 색으로 칠한다
  track: ({
    progress,
    ringClassName,
    accentClassName,
    className,
    ...props
  }: IconProps & {
    progress: number;
    ringClassName: string;
    accentClassName: string;
  }) => (
    <svg
      viewBox="0 0 120 64"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <g fill="none" strokeWidth="1" className={ringClassName}>
        {TRACK_RING_RADII.map(r => (
          <path key={r} d={stadiumPath(60, 32, 56, r)} stroke="currentColor" />
        ))}
      </g>
      <g fill="none" className={accentClassName}>
        {progress > 0 && (
          <path
            d={stadiumPath(60, 32, 56, 26)}
            pathLength={100}
            stroke="currentColor"
            strokeWidth="3.4"
            strokeLinecap="round"
            strokeDasharray={`${progress * 100} 100`}
          />
        )}
        <path d="M 60 48 V 60" stroke="currentColor" strokeWidth="1.4" />
      </g>
    </svg>
  ),
  spinner: ({ className, ...props }: IconProps) => (
    <svg
      role="img"
      xmlns="http://www.w3.org/2000/svg"
      width="80"
      height="80"
      viewBox="0 0 80 80"
      fill="none"
      className={cn("size-full", className)}
      {...props}
    >
      <path
        d="M80 40C80 62.0914 62.0914 80 40 80C17.9086 80 0 62.0914 0 40C0 17.9086 17.9086 0 40 0C62.0914 0 80 17.9086 80 40ZM4 40C4 59.8823 20.1177 76 40 76C59.8823 76 76 59.8823 76 40C76 20.1177 59.8823 4 40 4C20.1177 4 4 20.1177 4 40Z"
        fill="#E2E6EA"
      />
      <path
        d="M40 2C40 0.895431 40.8958 -0.00388908 41.9994 0.0499868C47.7036 0.328341 53.2905 1.84623 58.3529 4.50538C64.1215 7.53535 69.0535 11.9369 72.6975 17.3115C76.3415 22.6861 78.5781 28.8676 79.2075 35.3C79.2619 35.8562 78.8545 36.3423 78.2981 36.3963C77.7418 36.4504 77.2451 36.0435 77.1905 35.4875C76.6002 29.4535 74.502 23.6555 71.0825 18.6137C67.6629 13.5718 63.0328 9.44164 57.6186 6.5983C52.8769 4.10809 47.6476 2.68158 42.3061 2.41224C41.2039 2.35666 40 1.6 40 2Z"
        fill="currentColor"
      />
    </svg>
  ),
  exclamationFill: ({ size = 24, className, ...props }: IconProps) => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("shrink-0", className)}
      {...props}
    >
      <path
        d="M12 8.8V12M12 15.2H12.008M20 12C20 16.4183 16.4183 20 12 20C7.58172 20 4 16.4183 4 12C4 7.58172 7.58172 4 12 4C16.4183 4 20 7.58172 20 12Z"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  ),
  exclamationFillWhite: ({ size = 24, className, ...props }: IconProps) => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("shrink-0", className)}
      {...props}
    >
      <circle cx="12" cy="12" r="8" fill="white" />
      <path
        d="M12 8.8V12M12 15.2H12.008"
        stroke="#4F4F4F"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  ),
};
