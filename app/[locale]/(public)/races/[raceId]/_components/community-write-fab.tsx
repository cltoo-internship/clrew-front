import { Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";

interface CommunityWriteFabProps {
  raceId: number;
  // 비로그인이면 로그인 안내(V0)를 띄우고, 로그인돼 있으면 action 을 실행한다
  requireLogin: (action?: () => void) => void;
}

// 정보 나눠요 탭 오른쪽 아래 고정 글쓰기 버튼. 검정 원 + 라임 아이콘.
// 이벤트 상세 시안(404:34)의 72px 는 화면에 비해 커서 커뮤니티 시안 FAB/글쓰기(859:141)의 56px 를 따른다
export const CommunityWriteFab = ({
  raceId,
  requireLogin,
}: CommunityWriteFabProps) => {
  const t = useTranslations("RaceDetail");
  const router = useRouter();

  return (
    <Button
      variant="ink"
      size={null}
      fontSize={null}
      aria-label={t("write")}
      onClick={() =>
        requireLogin(() => router.push(`/races/${raceId}/posts/new`))
      }
      className="size-14 rounded-full"
    >
      {/* lucide Plus 는 24 중 14 길이라 size 31 이면 시안의 18px. 두께는 크기와 상관없이 2.4px */}
      <Plus
        size={31}
        strokeWidth={2.4}
        absoluteStrokeWidth
        className="text-brand-500"
      />
    </Button>
  );
};
