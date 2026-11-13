import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useInView } from "react-intersection-observer";

import { CommunityFeedRow } from "@/app/[locale]/(public)/community/_components/community-feed-row";
import { Loading } from "@/components/loading";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { CommunityFeedPost, CommunityScope } from "@/core/community/types";
import { shouldShowEventTag } from "@/core/community/utils";
import { trackEvent } from "@/util/analytics-util";

const REVIEW_CATEGORY_NAME = "후기";

const FeedLoadMoreTrigger = ({ onVisible }: { onVisible: () => void }) => {
  const { ref } = useInView({
    rootMargin: "200px",
    onChange: inView => {
      if (inView) onVisible();
    },
  });

  return <div ref={ref} aria-hidden="true" className="h-px" />;
};

interface CommunityInfoFeedProps {
  scope: CommunityScope;
  categoryName: string | null;
  posts: CommunityFeedPost[];
  isLoading: boolean;
  hasMore: boolean;
  onLoadMore: () => void;
  // 후기는 대회 당일부터라, 보이는 이벤트가 모두 대회 전이면 안내를 덧붙인다
  isEveryRaceBeforeStart: boolean;
  onShowAllEvents: () => void;
}

// 정보 나눠요 피드(E5-1). 범위와 말머리를 모두 만족하는 글을 최신순으로 20개씩 보여 준다
export const CommunityInfoFeed = ({
  scope,
  categoryName,
  posts,
  isLoading,
  hasMore,
  onLoadMore,
  isEveryRaceBeforeStart,
  onShowAllEvents,
}: CommunityInfoFeedProps) => {
  const t = useTranslations("CommunityHome");

  if (isLoading && posts.length === 0) return <Loading className="flex-1" />;

  if (posts.length === 0) {
    const isReviewNotOpen =
      categoryName === REVIEW_CATEGORY_NAME && isEveryRaceBeforeStart;
    return (
      <EmptyState
        title={
          categoryName
            ? t("emptyCategory", { category: categoryName })
            : t("noPosts")
        }
        description={isReviewNotOpen ? t("reviewNotOpen") : undefined}
        action={
          scope.kind !== "ALL" && (
            <Button
              variant="ink"
              size="sm"
              fontSize="14_bold"
              onClick={onShowAllEvents}
            >
              {t("viewAllEvents")}
            </Button>
          )
        }
      />
    );
  }

  return (
    <div className="px-5">
      <ul>
        {posts.map(post => (
          <li key={`${post.raceId}-${post.id}`}>
            <CommunityFeedRow
              post={post}
              showEventTag={shouldShowEventTag(scope)}
            />
          </li>
        ))}
      </ul>
      {hasMore && (
        <FeedLoadMoreTrigger key={posts.length} onVisible={onLoadMore} />
      )}
      {scope.kind === "RACE" && (
        <Link
          href={`/races/${scope.raceId}?from=community`}
          onClick={() =>
            trackEvent("event_link_click", {
              link: "E5-1-2",
              event_id: scope.raceId,
            })
          }
          className="flex items-center justify-center py-5 text-label-semibold-13 text-gray-600"
        >
          {t("eventBoard")}
          <ChevronRight size={14} aria-hidden="true" />
        </Link>
      )}
    </div>
  );
};
