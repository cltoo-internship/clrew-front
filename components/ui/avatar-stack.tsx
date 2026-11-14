import { Avatar } from "@/components/ui/avatar";
import { cn } from "@/util/other-utils";

// 크기는 시안 그대로다
const AVATAR_SIZES = {
  // 함께 달려요 대시보드 "이번 주 성공" 타일(E4)
  sm: {
    size: 15.34,
    borderSize: 0.57,
    borderColor: "#f7f7f7",
    overlap: "-ml-[4.84px]",
  },
  // 커뮤니티 탭 함께 달려요(E5-2)
  md: { size: 26, borderSize: 2, borderColor: "#ffffff", overlap: "-ml-1.5" },
  // 이벤트 상세 "N명이 함께 달리는 중!"(E1)
  lg: {
    size: 27,
    borderSize: 1,
    borderColor: "#f7f7f7",
    overlap: "-ml-[8.5px]",
  },
};

// 오늘 인증한 회원(TodayCertifiedMember) · 대회 인증 회원(RaceCertifiedMember) 모두 이 모양이다
interface AvatarStackMember {
  memberId: number;
  memberName?: string | null;
}

interface AvatarStackProps {
  members: AvatarStackMember[];
  max?: number;
  size?: keyof typeof AVATAR_SIZES;
  className?: string;
}

// 인증한 회원 프로필을 겹쳐 그린다. 옆의 "오늘 N명 인증" 문구가 내용을 전하므로 읽어 주지 않는다
export const AvatarStack = ({
  members,
  max = 4,
  size = "md",
  className,
}: AvatarStackProps) => {
  if (members.length === 0) return null;

  const visibleMembers = members.slice(0, max);
  const { overlap, ...avatarSize } = AVATAR_SIZES[size];

  return (
    <span aria-hidden="true" className={cn("flex", className)}>
      {visibleMembers.map((member, index) => (
        <Avatar
          key={member.memberId}
          name={member.memberName ?? null}
          {...avatarSize}
          className={cn("relative", index > 0 && overlap)}
          // 응답이 최근 인증 순이라 앞사람이 위로 오게 쌓는다
          style={{ zIndex: visibleMembers.length - index }}
        />
      ))}
    </span>
  );
};
