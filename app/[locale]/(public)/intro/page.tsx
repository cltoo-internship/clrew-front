"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";

import {
  CertificationCardVisual,
  ChallengeVisual,
  RaceSearchVisual,
} from "@/app/[locale]/(public)/intro/_components/intro-visuals";
import { Wordmark } from "@/components/layout/wordmark";
import { Button } from "@/components/ui/button";
import { useMarkIntroSeen } from "@/hooks/use-intro-seen";
import { useSnapCarouselIndex } from "@/hooks/use-snap-carousel-index";
import { cn } from "@/util/other-utils";

const FEATURE_SLIDES = [
  { key: "raceSearch", Visual: RaceSearchVisual },
  { key: "challenge", Visual: ChallengeVisual },
  { key: "card", Visual: CertificationCardVisual },
] as const;

const SLIDE_COUNT = FEATURE_SLIDES.length + 1;

const IntroPage = () => {
  const t = useTranslations("Intro");
  const markIntroSeen = useMarkIntroSeen();
  const { containerRef, index, handleScroll } =
    useSnapCarouselIndex(SLIDE_COUNT);

  return (
    <div className="flex min-h-dvh flex-col bg-gray-25">
      <header className="px-5 pt-5">
        <Wordmark height={21} />
      </header>

      <div
        ref={containerRef}
        onScroll={handleScroll}
        className="scrollbar-hide flex flex-1 snap-x snap-mandatory overflow-x-auto overscroll-x-contain"
      >
        <section className="flex w-full shrink-0 snap-start flex-col justify-center px-8">
          <h1 className="text-[40px] font-bold leading-[1.35]">
            {t("brand.line1")}
            <br />
            {t("brand.line2")}
            <img
              src="/images/intro/lime-dot.svg"
              alt=""
              width={11}
              height={11}
              className="ml-2 inline-block"
            />
          </h1>
          <p className="mt-5 text-body-regular-16 text-gray-600">
            {t("brand.description")}
            <br />
            {t("brand.descriptionLead")}
            <span className="font-medium text-gray-950">
              Together, CLRUNNERS!
            </span>
          </p>
        </section>

        {FEATURE_SLIDES.map(({ key, Visual }) => (
          <section
            key={key}
            className="flex w-full shrink-0 snap-start flex-col justify-center px-8"
          >
            <Visual />
            <h2 className="mt-9 whitespace-pre-line text-center text-[26px] font-bold leading-[1.4]">
              {t(`${key}.title`)}
            </h2>
            <p className="mt-3 whitespace-pre-line text-center text-body-regular-15 text-gray-500">
              {t(`${key}.description`)}
            </p>
          </section>
        ))}
      </div>

      <footer className="px-5 pb-safe pt-6">
        <div
          className="flex justify-center gap-1.5"
          aria-label={t("pageIndicator", {
            current: index + 1,
            total: SLIDE_COUNT,
          })}
        >
          {Array.from({ length: SLIDE_COUNT }, (_, slide) => (
            <span
              key={slide}
              className={cn(
                "h-1.5 rounded-[3px] transition-all",
                slide === index ? "w-[18px] bg-gray-950" : "w-1.5 bg-gray-200",
              )}
            />
          ))}
        </div>
        <Button
          asChild
          variant="black"
          size="lg"
          fontSize="16_bold"
          className="mt-12 rounded-12"
        >
          <Link href="/signin" onClick={markIntroSeen}>
            {t("login")}
          </Link>
        </Button>
        <Button
          asChild
          variant="ghost"
          size="md"
          fontSize={null}
          className="mt-2 text-label-medium-14 text-gray-700 underline"
        >
          <Link href="/" onClick={markIntroSeen}>
            {t("browse")}
          </Link>
        </Button>
      </footer>
    </div>
  );
};

export default IntroPage;
