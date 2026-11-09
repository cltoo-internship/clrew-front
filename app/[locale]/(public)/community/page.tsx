"use client";

import { Fragment } from "react";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";

import { CommunityChallengeGroup } from "@/app/[locale]/(public)/community/_components/community-challenge-group";
import { CommunityEmptyState } from "@/app/[locale]/(public)/community/_components/community-empty-state";
import { CommunityPostGroup } from "@/app/[locale]/(public)/community/_components/community-post-group";
import { TabBar } from "@/components/layout/tab-bar";
import { Loading } from "@/components/loading";
import { UnderlineTabs } from "@/components/ui/underline-tabs";
import { useBookmarkedRaceChallenges } from "@/hooks/agent-query/use-bookmarked-race-challenges";
import { useBookmarkedRaceCommunityPosts } from "@/hooks/agent-query/use-bookmarked-race-community-posts";
import { useMyProfile } from "@/hooks/agent-query/use-my-profile";
import { getAuthPath } from "@/util/redirect-util";

type CommunityTab = "info" | "run";

// 관심 이벤트 묶음 사이 8px 회색 띠
const SectionGap = () => (
  <div aria-hidden="true" className="h-2 bg-[#f2f3ef]" />
);

// 하단 [커뮤니티] 탭(E5). 관심 이벤트별로 정보 나눠요 / 함께 달려요를 모아 보여 준다
const CommunityPage = () => {
  const t = useTranslations("CommunityHome");
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const tab: CommunityTab = searchParams.get("tab") === "run" ? "run" : "info";
  const { isLoaded, isLoggedIn } = useMyProfile();
  // 함께 달려요가 비었을 때 관심 이벤트가 아예 없는지 가리려고 두 목록을 함께 받는다
  const { bookmarkedRaceCommunityPosts } =
    useBookmarkedRaceCommunityPosts(isLoggedIn);
  const { bookmarkedRaceChallenges } = useBookmarkedRaceChallenges(isLoggedIn);

  const tabs: { value: CommunityTab; label: string }[] = [
    { value: "info", label: t("infoTab") },
    { value: "run", label: t("runTab") },
  ];

  const changeTab = (next: CommunityTab) =>
    router.replace(next === "run" ? `${pathname}?tab=run` : pathname, {
      scroll: false,
    });

  const renderContent = () => {
    if (!isLoaded) return <Loading className="flex-1" />;
    if (!isLoggedIn) {
      return (
        <CommunityEmptyState
          kind="guest"
          loginHref={getAuthPath(
            "/signin",
            `${pathname}${tab === "run" ? "?tab=run" : ""}`,
          )}
        />
      );
    }
    if (bookmarkedRaceCommunityPosts === null) {
      return <Loading className="flex-1" />;
    }

    if (tab === "info") {
      if (bookmarkedRaceCommunityPosts.length === 0) {
        return <CommunityEmptyState kind="empty" />;
      }
      return bookmarkedRaceCommunityPosts.map((group, index) => (
        <Fragment key={group.raceId}>
          {index > 0 && <SectionGap />}
          <CommunityPostGroup group={group} />
        </Fragment>
      ));
    }

    if (bookmarkedRaceChallenges === null) {
      return <Loading className="flex-1" />;
    }
    // 함께 달려요는 진행 중인 주차가 있는 대회만 오므로, 관심 이벤트가 있어도 빌 수 있다
    if (bookmarkedRaceChallenges.length === 0) {
      return (
        <CommunityEmptyState
          kind={
            bookmarkedRaceCommunityPosts.length > 0 ? "noChallenge" : "empty"
          }
        />
      );
    }
    return bookmarkedRaceChallenges.map((group, index) => (
      <Fragment key={group.raceId}>
        {index > 0 && <SectionGap />}
        <CommunityChallengeGroup group={group} />
      </Fragment>
    ));
  };

  return (
    <>
      <header className="flex h-12 shrink-0 items-center justify-center px-5">
        <h1 className="text-title-bold-20">{t("title")}</h1>
      </header>
      <UnderlineTabs
        tabs={tabs}
        value={tab}
        onChange={changeTab}
        className="sticky top-0 z-10"
      />
      <main className="flex flex-1 flex-col">{renderContent()}</main>
      <TabBar active="community" />
    </>
  );
};

export default CommunityPage;
