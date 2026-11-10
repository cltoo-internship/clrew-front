import { cn } from "@/util/other-utils";

const AVATAR_TONES = [
  "bg-blue-100",
  "bg-yellow-100",
  "bg-green-50",
  "bg-purple-50",
  "bg-red-50",
  "bg-gray-50",
  "bg-brand-100",
];

// 프로필 이미지가 아직 없어 닉네임 첫 글자 + 이름별 고정 배경색으로 그린다
const getAvatarTone = (name: string) =>
  AVATAR_TONES[
    [...name].reduce((sum, c) => sum + c.charCodeAt(0), 0) % AVATAR_TONES.length
  ];

interface AvatarProps {
  name: string | null;
  className?: string;
  style?: React.CSSProperties;
}

export const Avatar = ({ name, className, style }: AvatarProps) => {
  const displayName = name ?? "?";
  return (
    <span
      aria-hidden="true"
      style={style}
      className={cn(
        "grid size-7 shrink-0 place-items-center rounded-full text-caption-semibold-11 text-gray-800",
        getAvatarTone(displayName),
        className,
      )}
    >
      {displayName[0]}
    </span>
  );
};
