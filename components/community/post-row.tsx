import Link from "next/link";
import { useTranslations } from "next-intl";

import { CategoryTag } from "@/components/community/category-tag";
import { CommunityPostSummary } from "@/core/community/types";
import { useRelativeTimeFormatter } from "@/hooks/use-relative-time-formatter";
import { savePendingAnalyticsContext } from "@/util/sessionstorage/analytics-sessionstorage";

interface PostRowProps {
  raceId: number;
  post: CommunityPostSummary;
}

export const PostRow = ({ raceId, post }: PostRowProps) => {
  const t = useTranslations("PostRow");
  const formatRelativeTime = useRelativeTimeFormatter();
  return (
    <Link
      href={`/races/${raceId}/posts/${post.id}`}
      onClick={() => savePendingAnalyticsContext("postViewSource", "E1")}
      className="flex flex-col items-start gap-1.5 py-4"
    >
      <CategoryTag name={post.communityPostCategoryName} />
      <p className="w-full truncate text-[15px] font-bold leading-normal">
        {post.title}
      </p>
      <p className="text-body-regular-12 tabular-nums text-gray-500">
        {t("meta", {
          name: post.memberName ?? "",
          time: formatRelativeTime(post.createdAt),
          viewCount: post.viewCount,
          commentCount: post.commentCount,
        })}
      </p>
    </Link>
  );
};
