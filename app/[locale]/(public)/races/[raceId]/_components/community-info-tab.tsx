import { useState } from "react";

import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

import { PostRow } from "@/components/community/post-row";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Chip } from "@/components/ui/chip";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { RaceDetail } from "@/core/race/types";
import { isReviewOpen, isRaceEnded } from "@/core/race/utils";
import { useCommunityPostCategories } from "@/hooks/agent-query/use-community-post-categories";
import { useCommunityPosts } from "@/hooks/agent-query/use-community-posts";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { LoginPromptTrigger, trackEvent } from "@/util/analytics-util";
import { savePendingAnalyticsContext } from "@/util/sessionstorage/analytics-sessionstorage";

interface CommunityInfoTabProps {
  race: RaceDetail;
  requireLogin: (action?: () => void, trigger?: LoginPromptTrigger) => void;
}

export const CommunityInfoTab = ({
  race,
  requireLogin,
}: CommunityInfoTabProps) => {
  const t = useTranslations("CommunityInfo");
  const tCommon = useTranslations("Common");
  const router = useRouter();
  const reviewOpen = isReviewOpen(race.startAt);
  const [categoryId, setCategoryId] = useState<number | undefined>();
  const [keyword, setKeyword] = useState("");
  const debouncedKeyword = useDebouncedValue(keyword.trim());
  const { categories } = useCommunityPostCategories(race.communityId);
  const { posts, isLoading } = useCommunityPosts(race.communityId, {
    communityPostCategoryId: categoryId,
    keyword: debouncedKeyword || undefined,
  });
  const reviewCategory = categories.find(c => c.afterRaceOnly);
  const visibleCategories = categories.filter(
    c => !c.afterRaceOnly || reviewOpen,
  );

  return (
    // 아래 여백: 탭 바 위 글쓰기 FAB(56px + 간격 26px)에 마지막 게시물이 가리지 않게 둔다
    <div className="px-5 pb-[94px] pt-4">
      <Input
        variant="filled"
        value={keyword}
        onChange={e => setKeyword(e.target.value)}
        aria-label={t("searchLabel")}
        placeholder={t("searchPlaceholder")}
        leftElement={<Search size={16} className="text-gray-400" />}
        className="h-11 text-body-regular-14"
      />

      <div className="scrollbar-hide -mx-5 flex gap-1.5 overflow-x-auto px-5 pt-3">
        <Chip
          selected={categoryId === undefined}
          onClick={() => setCategoryId(undefined)}
        >
          {tCommon("all")}
        </Chip>
        {visibleCategories.map(category => (
          <Chip
            key={category.id}
            selected={categoryId === category.id}
            onClick={() => setCategoryId(category.id)}
          >
            {category.name}
          </Chip>
        ))}
      </div>

      {reviewCategory && isRaceEnded(race.startAt) && (
        <Card asChild tone="dark" padding="md" className="mt-3">
          <section>
            <h3 className="text-title-bold-16">{t("reviewPromptTitle")}</h3>
            <p className="mt-1 text-body-regular-12 text-gray-400">
              {t("reviewPromptDescription")}
            </p>
            <Button
              variant="neon"
              size="sm"
              fontSize="14_bold"
              className="mt-3"
              onClick={() =>
                requireLogin(() => {
                  trackEvent("post_create_start", {
                    entry: "E6",
                    event_id: race.id,
                  });
                  savePendingAnalyticsContext("postCreateEntry", "E6");
                  router.push(
                    `/races/${race.id}/posts/new?categoryId=${reviewCategory.id}`,
                  );
                }, "write")
              }
            >
              {t("writeReview", { category: reviewCategory.name })}
            </Button>
          </section>
        </Card>
      )}

      <div className="mt-2 divide-y divide-gray-50">
        {posts.map(post => (
          <PostRow key={post.id} raceId={race.id} post={post} />
        ))}
      </div>

      {!isLoading && posts.length === 0 && (
        <EmptyState
          title={t("emptyTitle")}
          description={t("emptyDescription")}
        />
      )}
    </div>
  );
};
