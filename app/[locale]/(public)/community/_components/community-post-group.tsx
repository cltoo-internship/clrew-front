import Link from "next/link";
import { useTranslations } from "next-intl";

import { CommunityRaceHeader } from "@/app/[locale]/(public)/community/_components/community-race-header";
import { BookmarkedRaceCommunityPosts } from "@/core/community/types";
import { savePendingAnalyticsContext } from "@/util/sessionstorage/analytics-sessionstorage";

interface CommunityPostGroupProps {
  group: BookmarkedRaceCommunityPosts;
}

// 정보 나눠요(E5-1): 관심 이벤트마다 최신 글 3개(제목 · 댓글 수). 제목은 한 줄로 자른다
export const CommunityPostGroup = ({
  group: { raceId, name, startAt, communityPosts },
}: CommunityPostGroupProps) => {
  const t = useTranslations("CommunityHome");

  return (
    <section className="flex flex-col gap-1 px-5 pb-3 pt-5">
      <CommunityRaceHeader
        raceId={raceId}
        name={name}
        startAt={startAt}
        // 이벤트 상세 탭 바에서 [커뮤니티] 를 활성으로 유지한다
        moreHref={`/races/${raceId}?from=community`}
      />
      {communityPosts.length > 0 ? (
        <ul>
          {communityPosts.map(post => (
            <li key={post.communityPostId}>
              <Link
                href={`/races/${raceId}/posts/${post.communityPostId}`}
                onClick={() =>
                  savePendingAnalyticsContext("postViewSource", "E5")
                }
                className="flex items-center gap-3 border-b border-[#eee] py-3"
              >
                <span className="min-w-0 flex-1 truncate text-body-regular-14 leading-[1.4]">
                  {post.title}
                </span>
                <span className="shrink-0 text-body-regular-12 leading-[1.4] text-gray-400">
                  {t("commentCount", { count: post.commentCount })}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="border-b border-[#eee] py-3 text-body-regular-14 leading-[1.4] text-gray-400">
          {t("noPosts")}
        </p>
      )}
    </section>
  );
};
