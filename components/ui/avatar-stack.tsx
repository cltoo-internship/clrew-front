import { Avatar } from "@/components/ui/avatar";
import { TodayCertifiedMember } from "@/core/challenge/types";
import { cn } from "@/util/other-utils";

// 크기는 시안 그대로다. 배경색은 Avatar 의 이름별 색을 쓴다
const SIZE_CLASS_NAMES = {
  // 함께 달려요 대시보드 "이번 주 성공" 타일(E4)
  sm: {
    avatar:
      "size-[15.34px] border-[0.57px] border-[#f7f7f7] text-[5.11px] font-medium",
    overlap: "-ml-[4.84px]",
  },
  // 커뮤니티 탭 함께 달려요(E5-2)
  md: {
    avatar:
      "size-[26px] border-2 border-white text-[11.38px] font-bold text-gray-950",
    overlap: "-ml-1.5",
  },
};

interface AvatarStackProps {
  members: TodayCertifiedMember[];
  max?: number;
  size?: keyof typeof SIZE_CLASS_NAMES;
  className?: string;
}

// 오늘 인증한 회원 프로필을 겹쳐 그린다. 옆의 "오늘 N명 인증" 문구가 내용을 전하므로 읽어 주지 않는다
export const AvatarStack = ({
  members,
  max = 4,
  size = "md",
  className,
}: AvatarStackProps) => {
  if (members.length === 0) return null;

  const visibleMembers = members.slice(0, max);
  const sizeClassNames = SIZE_CLASS_NAMES[size];

  return (
    <span aria-hidden="true" className={cn("flex", className)}>
      {visibleMembers.map((member, index) => (
        <Avatar
          key={member.memberId}
          name={member.memberName ?? null}
          className={cn(
            "relative",
            sizeClassNames.avatar,
            index > 0 && sizeClassNames.overlap,
          )}
          // 응답이 최근 인증 순이라 앞사람이 위로 오게 쌓는다
          style={{ zIndex: visibleMembers.length - index }}
        />
      ))}
    </span>
  );
};
