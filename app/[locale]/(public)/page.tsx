"use client";

import { CertificationCarousel } from "@/app/[locale]/(public)/_components/certification-carousel";
import { MyRacesCard } from "@/app/[locale]/(public)/_components/my-races-card";
import { RaceListSection } from "@/app/[locale]/(public)/_components/race-list-section";
import { RootHeader } from "@/components/layout/root-header";
import { TabBar } from "@/components/layout/tab-bar";
import { useMyProfile } from "@/hooks/agent-query/use-my-profile";
import { useMyRaces } from "@/hooks/agent-query/use-my-races";
import { useRedirectToIntroOnFirstVisit } from "@/hooks/use-intro-seen";

const HomePage = () => {
  const { myProfile } = useMyProfile();
  const myRaces = useMyRaces(!!myProfile);
  useRedirectToIntroOnFirstVisit();

  return (
    <>
      <RootHeader />
      <main className="flex-1 pb-8">
        {myProfile && (
          <div className="pt-2">
            <MyRacesCard memberName={myProfile.name} myRaces={myRaces} />
          </div>
        )}
        <CertificationCarousel
          firstCertifyState={
            myProfile && myRaces.challengeRaces.length > 0
              ? myRaces.certifyButtonState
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
