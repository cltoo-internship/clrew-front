"use client";

import Avvvatars from "avvvatars-react";

import { cn } from "@/util/other-utils";

interface AvatarProps {
  name: string | null;
  size?: number;
  borderSize?: number;
  borderColor?: string;
  className?: string;
  style?: React.CSSProperties;
}

// 프로필 이미지가 아직 없어 닉네임으로 고정된 도형 아바타를 그린다. 탈퇴 회원은 이름이 없어 "?" 로 만든다
export const Avatar = ({
  name,
  size = 28,
  borderSize,
  borderColor,
  className,
  style,
}: AvatarProps) => (
  <span
    data-avatar
    aria-hidden="true"
    style={style}
    className={cn("inline-flex shrink-0 rounded-full", className)}
  >
    <Avvvatars
      value={name ?? "?"}
      style="shape"
      size={size}
      border={borderSize !== undefined}
      borderSize={borderSize}
      borderColor={borderColor}
    />
  </span>
);
