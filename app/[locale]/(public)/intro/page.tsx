"use client";

import { useEffect } from "react";

import Link from "next/link";
import { useTranslations } from "next-intl";

import {
  CertificationCardVisual,
  ChallengeVisual,
  RaceSearchVisual,
} from "@/app/[locale]/(public)/intro/_components/intro-visuals";
import { HalftoneBackdrop } from "@/app/[locale]/(public)/intro/_components/halftone-backdrop";
import { Icons } from "@/components/icons";
import { Wordmark } from "@/components/layout/wordmark";
import { Button } from "@/components/ui/button";
import { useMarkIntroSeen } from "@/hooks/use-intro-seen";
import { useSnapCarouselIndex } from "@/hooks/use-snap-carousel-index";
import { OnboardingPage, trackEvent } from "@/util/analytics-util";
import { cn } from "@/util/other-utils";

const FEATURE_SLIDES = [
  { key: "raceSearch", Visual: RaceSearchVisual },
  { key: "challenge", Visual: ChallengeVisual },
  { key: "card", Visual: CertificationCardVisual },
] as const;

const SLIDE_COUNT = FEATURE_SLIDES.length + 1;

const ONBOARDING_PAGES: OnboardingPage[] = ["O1", "O2", "O3", "O4"];

const IntroPage = () => {
  const t = useTranslations("Intro");
  const markIntroSeen = useMarkIntroSeen();
  const { containerRef, index, handleScroll } =
    useSnapCarouselIndex(SLIDE_COUNT);
  const isBrandSlide = index === 0;
  const page = ONBOARDING_PAGES[index];

  useEffect(() => {
    trackEvent("onboarding_view", { page });
  }, [page]);

  return (
    <div className="relative isolate flex min-h-dvh flex-col bg-gray-25">
      <HalftoneBackdrop
        paused={!isBrandSlide}
        className={cn(
          "absolute inset-0 -z-10 transition-opacity duration-500",
          !isBrandSlide && "opacity-0",
        )}
      />
      <header className="flex items-center gap-1.5 px-5 pt-5">
        <Wordmark height={15} tone={isBrandSlide ? "light" : "default"} />
        <span
          className={cn(
            "text-[14px] font-bold leading-[1.5] transition-colors",
            isBrandSlide && "text-white",
          )}
        >
          Together, CLRUNNERS!
        </span>
      </header>

      <div
        ref={containerRef}
        onScroll={handleScroll}
        className="scrollbar-hide flex flex-1 snap-x snap-mandatory overflow-x-auto overscroll-x-contain"
      >
        <section className="flex w-full shrink-0 snap-start flex-col justify-end px-8 pb-6">
          <h1 className="text-[40px] font-bold leading-[1.35] text-white">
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
          <p className="mt-5 whitespace-pre-line text-body-regular-16 text-gray-200">
            {t("brand.description")}
          </p>
        </section>

        {FEATURE_SLIDES.map(({ key, Visual }) => (
          <section
            key={key}
            className="flex w-full shrink-0 snap-start flex-col justify-center px-8"
          >
            {/* 그림은 시안 폭 326px 고정이다. 더 좁은 화면(360px 폭 등)에서는 잘리거나 한쪽으로 쏠리므로 비율대로 줄여 가운데에 둔다.
                tan(atan2(a, b)) 는 길이 둘을 나눈 배율(100cqw ÷ 326px)을 구하는 CSS 표현이다 */}
            <div className="[container-type:inline-size]">
              <div className="mx-auto h-[min(250px,76.69cqw)] w-[min(326px,100cqw)]">
                <div className="w-[326px] origin-top-left [transform:scale(min(1,tan(atan2(100cqw,326px))))]">
                  <Visual />
                </div>
              </div>
            </div>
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
                slide === index ? "w-[18px]" : "w-1.5",
                isBrandSlide
                  ? slide === index
                    ? "bg-brand-500"
                    : "bg-white/30"
                  : slide === index
                  ? "bg-gray-950"
                  : "bg-gray-200",
              )}
            />
          ))}
        </div>
        <Button
          asChild
          variant={isBrandSlide ? "neon" : "black"}
          size="lg"
          fontSize="16_bold"
          className="mt-12 rounded-12"
        >
          <Link
            href="/signin"
            onClick={() => {
              trackEvent("onboarding_cta_click", { page, cta: "login" });
              markIntroSeen();
            }}
          >
            {/* 네온 버튼 위에서는 로고의 연두색 번개가 묻혀 단색 번개로 대신한다 */}
            {isBrandSlide ? (
              <Icons.cardBolt className="w-[14px] text-gray-950" />
            ) : (
              <Wordmark height={15} tone="light" />
            )}
            {t("login")}
          </Link>
        </Button>
        <Button
          asChild
          variant="ghost"
          size="md"
          fontSize={null}
          className={cn(
            "mt-2 text-label-medium-14 underline",
            isBrandSlide ? "text-gray-200" : "text-gray-700",
          )}
        >
          <Link
            href="/onboarding"
            onClick={() => {
              trackEvent("onboarding_cta_click", { page, cta: "browse" });
              markIntroSeen();
            }}
          >
            {t("browse")}
          </Link>
        </Button>
      </footer>
    </div>
  );
};

export default IntroPage;
