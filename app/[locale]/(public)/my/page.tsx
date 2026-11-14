"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";

import { MyCertificationRecord } from "@/app/[locale]/(public)/my/_components/my-certification-record";
import { TabBar } from "@/components/layout/tab-bar";
import { Loading } from "@/components/loading";
import { InitialAvatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { isRaceEnded } from "@/core/race/utils";
import { useMyBookmarkedRaces } from "@/hooks/agent-query/use-my-bookmarked-races";
import { useMyCertifiedRaces } from "@/hooks/agent-query/use-my-certified-races";
import { useMyCommunityActivity } from "@/hooks/agent-query/use-my-community-activity";
import { useMyProfile } from "@/hooks/agent-query/use-my-profile";
import { useRequireLoginPage } from "@/hooks/use-require-login-page";
import { joinWithMiddleDot } from "@/util/value-util";

const MyPage = () => {
  const t = useTranslations("My");
  const tEnums = useTranslations("Enums");
  const { isReady } = useRequireLoginPage();
  const { myProfile, signOut } = useMyProfile();
  const { races: bookmarkedRaces } = useMyBookmarkedRaces(isReady);
  const {
    races: certifiedRaces,
    totalCertificationCount,
    isLoading: isCertifiedRacesLoading,
  } = useMyCertifiedRaces(isReady);
  const { activity } = useMyCommunityActivity(isReady);

  if (!isReady || !myProfile) {
    return <Loading className="flex-1" />;
  }

  // H3 관심 필터는 아직 끝나지 않은 대회만 보여주므로 같은 기준으로 센다
  const upcomingBookmarkedRaceCount = bookmarkedRaces.filter(
    race => !isRaceEnded(race.startAt),
  ).length;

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
      href: "/races/search?filter=BOOKMARKED",
      label: t("bookmarkedCount"),
      value: t("items", { count: upcomingBookmarkedRaceCount }),
    },
    {
      href: "/my/community?tab=posts",
      label: t("myPosts"),
      value: t("items", { count: activity?.postCount ?? 0 }),
    },
    {
      href: "/my/community?tab=comments",
      label: t("myCommentedPosts"),
      value: t("items", { count: activity?.commentedPostCount ?? 0 }),
    },
  ];

  // 로그아웃하면 로그인 가드가 로그인 화면으로 보내므로, 그보다 먼저 홈으로 새로 연다
  const handleSignOut = () => {
    signOut();
    window.location.replace("/");
  };

  return (
    <>
      <header className="flex h-12 items-center px-5">
        <h1 className="text-[20px] font-bold leading-normal text-gray-950">
          {t("title")}
        </h1>
      </header>
      <main className="flex flex-1 flex-col px-5 pb-6 pt-2">
        <section className="flex items-center gap-3">
          <InitialAvatar
            name={myProfile.name}
            size={56}
            className="text-[20px]"
          />
          <div className="min-w-0">
            <p className="truncate text-[18px] font-bold leading-normal text-gray-950">
              {myProfile.name}
            </p>
            {profileMeta && (
              <p className="text-body-regular-12 text-gray-500">
                {profileMeta}
              </p>
            )}
          </div>
        </section>

        <ul className="mt-[18px] flex rounded-16 bg-gray-25 px-2 py-4">
          {stats.map(({ href, label, value }) => (
            <li key={href} className="flex-1">
              <Link
                href={href}
                className="flex flex-col items-center gap-0.5 whitespace-nowrap"
              >
                <span className="text-[20px] font-bold tabular-nums leading-normal text-gray-950">
                  {value}
                </span>
                <span className="text-[12px] leading-normal text-gray-500">
                  {label} <span className="font-bold">›</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>

        <hr className="mt-[18px] border-gray-100" />

        {!isCertifiedRacesLoading && (
          <MyCertificationRecord
            races={certifiedRaces}
            totalCertificationCount={totalCertificationCount}
            hasParticipatingRace={upcomingBookmarkedRaceCount > 0}
          />
        )}

        <Button
          variant="ghost"
          size={null}
          fontSize={null}
          onClick={handleSignOut}
          className="mx-auto mt-auto px-3 pt-10 text-body-regular-12 text-gray-400 underline underline-offset-2"
        >
          {t("logout")}
        </Button>
      </main>
      <TabBar active="my" />
    </>
  );
};

export default MyPage;
