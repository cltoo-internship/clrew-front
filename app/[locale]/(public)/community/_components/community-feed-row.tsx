import Link from "next/link";
import { useTranslations } from "next-intl";

import { CategoryTag } from "@/components/community/category-tag";
import { CommunityFeedPost } from "@/core/community/types";
import { useRelativeTimeFormatter } from "@/hooks/use-relative-time-formatter";
import { savePendingAnalyticsContext } from "@/util/sessionstorage/analytics-sessionstorage";

interface CommunityFeedRowProps {
  post: CommunityFeedPost;
  // 전체 · 관심 이벤트 범위에서만 어느 이벤트 글인지 보여 준다
  showEventTag: boolean;
}

export const CommunityFeedRow = ({
  post,
  showEventTag,
}: CommunityFeedRowProps) => {
  const t = useTranslations("CommunityHome");
  const formatRelativeTime = useRelativeTimeFormatter();

  return (
    <Link
      href={`/races/${post.raceId}/posts/${post.id}`}
      onClick={() => savePendingAnalyticsContext("postViewSource", "E5")}
      className="flex flex-col items-start gap-1.5 border-b border-[#eee] py-3.5"
    >
      <div className="flex w-full items-center gap-1.5">
        {showEventTag && (
          <span className="min-w-0 max-w-[55%] truncate text-label-semibold-12 text-gray-600">
            {post.raceName}
          </span>
        )}
        <CategoryTag name={post.communityPostCategoryName ?? null} />
      </div>
      <p className="w-full truncate text-title-bold-16">{post.title}</p>
      <p className="text-body-regular-12 tabular-nums text-gray-500">
        {t("postMeta", {
          name: post.memberName ?? "",
          time: formatRelativeTime(post.createdAt),
          commentCount: post.commentCount,
        })}
      </p>
    </Link>
  );
};
