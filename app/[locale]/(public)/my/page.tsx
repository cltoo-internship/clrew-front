"use client";

import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";

import { CollapsibleSection } from "@/app/[locale]/(public)/my/_components/collapsible-section";
import { MyRaceRow } from "@/app/[locale]/(public)/my/_components/my-race-row";
import { TabBar } from "@/components/layout/tab-bar";
import { Loading } from "@/components/loading";
import { Avatar } from "@/components/ui/avatar";
import { Card } from "@/components/ui/card";
import { sortRacesUpcomingFirst } from "@/core/race/utils";
import { useMyBookmarkedRaces } from "@/hooks/agent-query/use-my-bookmarked-races";
import { useMyCertifiedRaces } from "@/hooks/agent-query/use-my-certified-races";
import { useMyCommunityActivity } from "@/hooks/agent-query/use-my-community-activity";
import { useMyProfile } from "@/hooks/agent-query/use-my-profile";
import { useRequireLoginPage } from "@/hooks/use-require-login-page";
import { trackEventCardClick } from "@/util/event-card-analytics-util";
import { joinWithMiddleDot } from "@/util/value-util";

const MyPage = () => {
  const t = useTranslations("My");
  const tEnums = useTranslations("Enums");
  const { isReady } = useRequireLoginPage();
  const { myProfile } = useMyProfile();
  const { races: bookmarkedRaces } = useMyBookmarkedRaces(isReady);
  const { races: challengeRaces, totalCertificationCount } =
    useMyCertifiedRaces(isReady);
  const { activity } = useMyCommunityActivity(isReady);

  if (!isReady || !myProfile) {
    return <Loading className="flex-1" />;
  }

  // 챌린지 인증 내역과 겹치는 이벤트는 챌린지 인증 내역에만 보인다.
  // 러닝 인증을 하면 그 대회가 관심 이벤트에 자동 등록되므로, 요약 카드의 관심 이벤트 수도 이 목록 수로 맞춰야
  // 아래 [관심 이벤트] 섹션 수와 어긋나지 않는다
  const challengeRaceIds = new Set(challengeRaces.map(r => r.raceId));
  const visibleBookmarkedRaces = sortRacesUpcomingFirst(
    bookmarkedRaces.filter(r => !challengeRaceIds.has(r.raceId)),
  );
  const sortedChallengeRaces = sortRacesUpcomingFirst(challengeRaces);

  const profileMeta = joinWithMiddleDot(
    myProfile.runningPace &&
      t("pace", { pace: tEnums(`RunningPace.${myProfile.runningPace}`) }),
    myProfile.interestKeywords.length > 0
      ? t("keywords", {
          keywords: myProfile.interestKeywords
            .map(keyword => tEnums(`RunningKeyword.${keyword}`))
            .join(", "),
        })
      : null,
  );

  const stats = [
    {
      label: t("bookmarkedCount"),
      value: t("items", { count: visibleBookmarkedRaces.length }),
    },
    {
      label: t("certificationCount"),
      value: t("times", { count: totalCertificationCount }),
    },
    {
      label: t("challengeRaceCount"),
      value: t("items", { count: challengeRaces.length }),
    },
  ];

  const communityLinks = [
    {
      tab: "posts",
      label: t("myPosts"),
      count: activity?.postCount,
    },
    {
      tab: "comments",
      label: t("myCommentedPosts"),
      count: activity?.commentedPostCount,
    },
  ];

  return (
    <>
      <header className="flex h-12 items-center px-5">
        <h1 className="text-title-bold-20">{t("title")}</h1>
      </header>
      <main className="flex-1 px-5 pb-8">
        <section className="flex items-center gap-3 pt-2">
          <Avatar name={myProfile.name} className="size-14 text-xl" />
          <div className="min-w-0">
            <p className="text-title-bold-18">{myProfile.name}</p>
            {profileMeta && (
              <p className="mt-0.5 text-body-regular-12 text-gray-500">
                {profileMeta}
              </p>
            )}
          </div>
        </section>

        <Card asChild radius="12" padding="none">
          <dl className="mt-4 grid grid-cols-3 py-4 text-center">
            {stats.map(({ label, value }) => (
              <div key={label}>
                <dd className="text-title-bold-20 tabular-nums">{value}</dd>
                <dt className="text-body-regular-12 text-gray-500">{label}</dt>
              </div>
            ))}
          </dl>
        </Card>

        <section className="mt-6 border-t border-gray-100 pt-5">
          <h2 className="text-title-bold-18">{t("communityTitle")}</h2>
          <ul className="mt-2 divide-y divide-gray-50">
            {communityLinks.map(({ tab, label, count }) => (
              <li key={tab}>
                <Link
                  href={`/my/community?tab=${tab}`}
                  className="flex items-center py-3.5 text-label-medium-14"
                >
                  <span className="flex-1">{label}</span>
                  <span className="text-title-semibold-14 tabular-nums">
                    {count}
                  </span>
                  <ChevronRight size={16} className="ml-1 text-gray-400" />
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <div className="mt-6 grid gap-6">
          <CollapsibleSection
            title={t("bookmarkedTitle")}
            count={visibleBookmarkedRaces.length}
          >
            <ul className="mt-2 divide-y divide-gray-50">
              {visibleBookmarkedRaces.map(race => (
                <li key={race.raceId}>
                  <MyRaceRow
                    // 이벤트 상세 탭 바에서 [마이] 를 활성으로 유지한다
                    href={`/races/${race.raceId}?from=my`}
                    onClick={() => trackEventCardClick(race.raceId, "my")}
                    name={race.name}
                    startAt={race.startAt}
                  />
                </li>
              ))}
            </ul>
          </CollapsibleSection>

          <CollapsibleSection
            title={t("challengeTitle")}
            count={sortedChallengeRaces.length}
          >
            <ul className="mt-2 divide-y divide-gray-50">
              {sortedChallengeRaces.map(race => (
                <li key={race.raceId}>
                  <MyRaceRow
                    href={`/my/challenges/${race.raceId}`}
                    name={race.name}
                    startAt={race.startAt}
                    certificationCount={race.myCertificationCount}
                  />
                </li>
              ))}
            </ul>
          </CollapsibleSection>
        </div>
      </main>
      <TabBar active="my" />
    </>
  );
};

export default MyPage;
