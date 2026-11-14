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
  // 커뮤니티 게시글 [정보 더 보기](E5-1-2)로 들어오면 그 글의 말머리를 골라 둔다
  initialCategoryId?: number;
  requireLogin: (action?: () => void, trigger?: LoginPromptTrigger) => void;
}

export const CommunityInfoTab = ({
  race,
  initialCategoryId,
  requireLogin,
}: CommunityInfoTabProps) => {
  const t = useTranslations("CommunityInfo");
  const tCommon = useTranslations("Common");
  const router = useRouter();
  const reviewOpen = isReviewOpen(race.startAt);
  const [categoryId, setCategoryId] = useState<number | undefined>(
    initialCategoryId,
  );
  const [keyword, setKeyword] = useState("");
  const debouncedKeyword = useDebouncedValue(keyword.trim());
  const { categories } = useCommunityPostCategories(race.communityId);
  const { posts, isLoading } = useCommunityPosts(race.communityId, {
    communityPostCategoryId: categoryId,
    keyword: debouncedKeyword || undefined,
  });
  const reviewCategory = categories.find(c => c.afterRaceOnly);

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

      <div className="scrollbar-hide -mx-5 mt-4 flex gap-2 overflow-x-auto px-5">
        <Chip
          variant="soft"
          selected={categoryId === undefined}
          onClick={() => setCategoryId(undefined)}
        >
          {tCommon("all")}
        </Chip>
        {categories.map(category => {
          // 후기는 대회 당일 00시부터 열린다. 그 전에는 칩을 비활성으로 두고 아래에 안내한다
          const disabled = category.afterRaceOnly && !reviewOpen;
          return (
            <Chip
              key={category.id}
              variant="soft"
              selected={categoryId === category.id}
              disabled={disabled}
              onClick={() => setCategoryId(category.id)}
              className="disabled:text-gray-300 disabled:opacity-100"
            >
              {category.name}
            </Chip>
          );
        })}
      </div>
      {reviewCategory && !reviewOpen && (
        <p className="mt-4 text-caption-regular-11 text-gray-400">
          {t("reviewOpensOnRaceDay")}
        </p>
      )}

      {reviewCategory && isRaceEnded(race.startAt) && (
        <Card
          asChild
          tone="dark"
          padding={null}
          className="mt-4 grid justify-items-start gap-2.5 bg-gray-800 p-[18px]"
        >
          <section>
            <h3 className="text-title-bold-18">{t("reviewPromptTitle")}</h3>
            <p className="text-body-regular-14 text-gray-300">
              {t("reviewPromptDescription")}
            </p>
            <Button
              variant="neon"
              size="sm"
              fontSize="14_bold"
              className="h-10 rounded-12 px-4"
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

      {posts.length > 0 && (
        <div className="divide-y divide-gray-100 border-b border-gray-100">
          {posts.map(post => (
            <PostRow key={post.id} raceId={race.id} post={post} />
          ))}
        </div>
      )}

      {!isLoading && posts.length === 0 && (
        <EmptyState
          title={t("emptyTitle")}
          description={t("emptyDescription")}
        />
      )}
    </div>
  );
};
