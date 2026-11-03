"use client";

import { CertificationCarousel } from "@/app/[locale]/(public)/_components/certification-carousel";
import { MyRacesCard } from "@/app/[locale]/(public)/_components/my-races-card";
import { RaceListSection } from "@/app/[locale]/(public)/_components/race-list-section";
import { RaceSearchLink } from "@/app/[locale]/(public)/_components/race-search-link";
import { RootHeader } from "@/components/layout/root-header";
import { TabBar } from "@/components/layout/tab-bar";
import { useMyProfile } from "@/hooks/agent-query/use-my-profile";
import { useRedirectToIntroOnFirstVisit } from "@/hooks/use-intro-seen";

const HomePage = () => {
  const { myProfile } = useMyProfile();
  useRedirectToIntroOnFirstVisit();

  return (
    <>
      <RootHeader />
      <main className="flex-1 pb-8">
        {myProfile && (
          <div className="px-5 pt-2">
            <MyRacesCard memberName={myProfile.name} />
          </div>
        )}
        <CertificationCarousel />
        <div className="px-5 pt-6">
          <RaceSearchLink />
        </div>
        <RaceListSection />
      </main>
      <TabBar active="home" />
    </>
  );
};

export default HomePage;
