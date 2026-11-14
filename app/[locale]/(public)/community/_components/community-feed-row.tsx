import Link from "next/link";
import { useTranslations } from "next-intl";

import { Tag } from "@/components/ui/tag";
import { CommunityFeedPost } from "@/core/community/types";
import { useRelativeTimeFormatter } from "@/hooks/use-relative-time-formatter";
import { savePendingAnalyticsContext } from "@/util/sessionstorage/analytics-sessionstorage";

interface CommunityFeedRowProps {
  post: CommunityFeedPost;
  // 전체 · 관심 이벤트 범위에서만 어느 이벤트 글인지 보여 준다
  showEventTag: boolean;
}

// 정보 나눠요 피드 한 줄(E5-1). 이벤트 태그 · 말머리 → 제목 → 닉네임 · 시간 · 댓글 수
export const CommunityFeedRow = ({
  post,
  showEventTag,
}: CommunityFeedRowProps) => {
  const t = useTranslations("CommunityHome");
  const formatRelativeTime = useRelativeTimeFormatter();

  return (
    <Link
      // 게시글 상세에서 이벤트 게시판으로 가는 [정보 더 보기](E5-1-2)를 띄우려고 진입 경로를 넘긴다
      href={`/races/${post.raceId}/posts/${post.id}?from=community`}
      onClick={() => savePendingAnalyticsContext("postViewSource", "E5")}
      className="flex flex-col items-start gap-1 border-b border-[#eee] py-3.5"
    >
      <div className="flex w-full min-w-0 items-center gap-1.5">
        {showEventTag && (
          <Tag
            size="sm"
            className="min-w-0 max-w-[60%] bg-[#f4f4f4] px-1.5 text-[#6b6c66]"
          >
            <span className="truncate">{post.raceName}</span>
          </Tag>
        )}
        {post.communityPostCategoryName && (
          <span className="shrink-0 text-body-regular-12 text-gray-400">
            {post.communityPostCategoryName}
          </span>
        )}
      </div>
      <p className="w-full truncate text-[15px] leading-normal text-gray-950">
        {post.title}
      </p>
      <p className="text-body-regular-12 tabular-nums text-gray-400">
        {t("postMeta", {
          name: post.memberName ?? "",
          time: formatRelativeTime(post.createdAt),
          commentCount: post.commentCount,
        })}
      </p>
    </Link>
  );
};
