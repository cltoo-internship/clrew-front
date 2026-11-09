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

export const Icons = {
  // 인증카드 장식. 크기는 className 의 너비, 색은 currentColor 를 따른다
  cardBolt: (props: React.SVGProps<SVGSVGElement>) => (
    <svg
      viewBox="0 0 100.066 103.578"
      fill="currentColor"
      aria-hidden="true"
      {...props}
    >
      <path d="M35.6686 0H83.2698L67.0568 32.368H100.066L64.398 103.578H16.7966L33.0096 71.2096H0L35.6686 0Z" />
    </svg>
  ),
  // 인증 피드 전체보기(그리드) 토글. 시안 739:1193
  feedGrid: (props: React.SVGProps<SVGSVGElement>) => (
    <svg viewBox="0 0 13 13" fill="currentColor" aria-hidden="true" {...props}>
      <rect width="6.067" height="6.067" rx="0.867" />
      <rect x="6.933" width="6.067" height="6.067" rx="0.867" />
      <rect y="6.933" width="6.067" height="6.067" rx="0.867" />
      <rect x="6.933" y="6.933" width="6.067" height="6.067" rx="0.867" />
    </svg>
  ),
  cardPaperA: (props: React.SVGProps<SVGSVGElement>) => (
    <svg
      viewBox="0 0 16.425 13.95"
      fill="currentColor"
      aria-hidden="true"
      {...props}
    >
      <path d="M0 3.6L16.425 0L15.75 13.95L1.575 12.825L0 3.6Z" />
    </svg>
  ),
  cardPaperB: (props: React.SVGProps<SVGSVGElement>) => (
    <svg
      viewBox="0 0 17.325 12.375"
      fill="currentColor"
      aria-hidden="true"
      {...props}
    >
      <path d="M0 3.375L17.325 0L15.75 12.15L3.15 12.375L0 3.375Z" />
    </svg>
  ),
  cardPaperC: (props: React.SVGProps<SVGSVGElement>) => (
    <svg
      viewBox="0 0 12.6 11.925"
      fill="currentColor"
      aria-hidden="true"
      {...props}
    >
      <path d="M0 3.6L11.25 0L12.6 11.925L0.675 10.125L0 3.6Z" />
    </svg>
  ),
  cardWave: (props: React.SVGProps<SVGSVGElement>) => (
    <svg
      viewBox="0 0 243 164.025"
      fill="currentColor"
      aria-hidden="true"
      {...props}
    >
      <path d="M0 164.025V0.9L11.7 1.575L23.85 2.475L31.275 0L45.45 1.125L54.225 4.05L65.25 3.375L76.275 2.7L84.375 2.475L99 2.025L112.5 2.7L119.7 3.15L131.85 1.125L138.825 3.6L149.85 2.925H164.475L179.55 1.575L193.5 1.8L208.575 3.6L216.225 0.45L225 3.825L235.8 2.475L243 2.025V164.025H0Z" />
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
