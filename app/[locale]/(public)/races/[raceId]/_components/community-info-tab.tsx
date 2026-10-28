import { useState } from "react";

import { Pencil, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

import { PostRow } from "@/components/community/post-row";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { EmptyState } from "@/components/ui/empty-state";
import { Tag } from "@/components/ui/tag";
import { RaceDetail } from "@/core/race/types";
import { isRaceEnded } from "@/core/race/utils";
import { useCommunityPostCategories } from "@/hooks/agent-query/use-community-post-categories";
import { useCommunityPosts } from "@/hooks/agent-query/use-community-posts";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { formatMonthDayWithWeekday } from "@/util/date-util";

interface CommunityInfoTabProps {
  race: RaceDetail;
  requireLogin: (action?: () => void) => void;
}

export const CommunityInfoTab = ({
  race,
  requireLogin,
}: CommunityInfoTabProps) => {
  const t = useTranslations("CommunityInfo");
  const tCommon = useTranslations("Common");
  const router = useRouter();
  const ended = isRaceEnded(race.startAt);
  const [categoryId, setCategoryId] = useState<number | undefined>();
  const [keyword, setKeyword] = useState("");
  const debouncedKeyword = useDebouncedValue(keyword.trim());
  const { categories } = useCommunityPostCategories(race.communityId);
  const { posts, isLoading } = useCommunityPosts(race.communityId, {
    communityPostCategoryId: categoryId,
    keyword: debouncedKeyword || undefined,
  });

  const selectedCategory = categories.find(c => c.id === categoryId);
  const afterRaceCategory = categories.find(c => c.afterRaceOnly);
  const isLockedCategory = selectedCategory?.afterRaceOnly && !ended;

  return (
    <>
      <div className="flex gap-2 px-5 pt-3.5">
        <label className="flex h-10 min-w-0 flex-1 items-center gap-2 rounded-8 bg-gray-25 px-3">
          <Search size={16} />
          <input
            value={keyword}
            onChange={e => setKeyword(e.target.value)}
            aria-label={t("searchLabel")}
            placeholder={t("searchPlaceholder")}
            className="min-w-0 flex-1 bg-transparent text-body-regular-14 outline-none placeholder:text-gray-400"
          />
        </label>
        <Button
          variant="ink"
          fontSize="14_bold"
          className="h-10 shrink-0 rounded-full px-3.5 py-0"
          onClick={() =>
            requireLogin(() => router.push(`/races/${race.id}/posts/new`))
          }
        >
          <Pencil size={16} strokeWidth={2.2} /> {t("write")}
        </Button>
      </div>

      <div className="scrollbar-hide flex gap-1.5 overflow-x-auto px-5 pb-0.5 pt-2.5">
        <Chip
          selected={categoryId === undefined}
          onClick={() => setCategoryId(undefined)}
        >
          {tCommon("all")}
        </Chip>
        {categories.map(category => (
          <Chip
            key={category.id}
            selected={categoryId === category.id}
            onClick={() => setCategoryId(category.id)}
          >
            {category.name}
          </Chip>
        ))}
      </div>

      <div className="px-5 pb-8">
        {ended && afterRaceCategory && categoryId !== afterRaceCategory.id && (
          <button
            type="button"
            onClick={() => setCategoryId(afterRaceCategory.id)}
            className="mb-0.5 mt-2.5 flex w-full items-center gap-3 rounded-[14px] bg-gray-950 px-4 py-3.5 text-left text-white"
          >
            <span className="flex-1">
              <span className="block text-title-bold-16">
                {t("afterRaceOpened", { category: afterRaceCategory.name })}
              </span>
              <span className="text-body-regular-12 text-gray-400">
                {t("afterRaceDescription")}
              </span>
            </span>
            <Tag tone="neon">
              {t("afterRaceView", { category: afterRaceCategory.name })}
            </Tag>
          </button>
        )}

        {posts.map(post => (
          <PostRow key={post.id} raceId={race.id} post={post} />
        ))}

        {!isLoading && posts.length === 0 && (
          <EmptyState
            title={
              isLockedCategory
                ? t("lockedTitle", { category: selectedCategory?.name })
                : t("emptyTitle")
            }
            description={
              isLockedCategory
                ? t("lockedDescription", {
                    date: formatMonthDayWithWeekday(race.startAt),
                  })
                : t("emptyDescription")
            }
          />
        )}
      </div>
    </>
  );
};
