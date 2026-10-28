"use client";

import { CertificationCarousel } from "@/app/[locale]/(public)/_components/certification-carousel";
import { GuestIntroCard } from "@/app/[locale]/(public)/_components/guest-intro-card";
import { MyChallengeCard } from "@/app/[locale]/(public)/_components/my-challenge-card";
import { RaceListSection } from "@/app/[locale]/(public)/_components/race-list-section";
import { RootHeader } from "@/components/layout/root-header";
import { Skeleton } from "@/components/ui/skeleton";
import { useMyProfile } from "@/hooks/agent-query/use-my-profile";

const HomePage = () => {
  const { myProfile, isLoaded } = useMyProfile();

  return (
    <>
      <RootHeader />
      <main className="flex-1 pb-8">
        <div className="px-5">
          {!isLoaded && (
            <Skeleton className="h-[200px] rounded-16 bg-gray-100" />
          )}
          {isLoaded &&
            (myProfile ? (
              <MyChallengeCard memberName={myProfile.name} />
            ) : (
              <GuestIntroCard />
            ))}
        </div>
        <CertificationCarousel />
        <RaceListSection />
      </main>
    </>
  );
};

export default HomePage;
