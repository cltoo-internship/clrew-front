"use client";

import { BetaFeedbackBanner } from "@/app/[locale]/(public)/_components/beta-feedback-banner";
import { CertificationCarousel } from "@/app/[locale]/(public)/_components/certification-carousel";
import { RaceListSection } from "@/app/[locale]/(public)/_components/race-list-section";
import { RootHeader } from "@/components/layout/root-header";
import { TabBar } from "@/components/layout/tab-bar";
import { useMyProfile } from "@/hooks/agent-query/use-my-profile";
import { useMyRaces } from "@/hooks/agent-query/use-my-races";
import { useRedirectToIntroOnFirstVisit } from "@/hooks/use-intro-seen";
import { useTrackHomeView } from "@/hooks/use-track-home-view";

const HomePage = () => {
  const { myProfile, isLoaded } = useMyProfile();
  const myRaces = useMyRaces(!!myProfile);
  useRedirectToIntroOnFirstVisit();
  useTrackHomeView(isLoaded && !myRaces.isLoading, {
    isLoggedIn: !!myProfile,
    challengeRaceCount: myRaces.challengeRaces.length,
    bookmarkedChallengeCount: myRaces.bookmarkedChallenges.length,
  });

  return (
    <>
      <RootHeader />
      <main className="flex-1 pb-8">
        {/* 시안 H1-β 는 비로그인 홈에만 배너를 둔다. 로그인 여부를 알기 전에는 그리지 않는다 */}
        {isLoaded && !myProfile && <BetaFeedbackBanner />}
        <CertificationCarousel
          myChallenge={
            myProfile && myRaces.challengeRaces.length > 0
              ? {
                  races: myRaces.challengeRaces,
                  certifyButtonState: myRaces.certifyButtonState,
                  todayCertificationId: myRaces.todayCertificationId,
                }
              : undefined
          }
        />
        <RaceListSection />
      </main>
      <TabBar active="home" />
    </>
  );
};

export default HomePage;
