"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";

import { Wordmark } from "@/components/layout/wordmark";
import { InitialAvatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useMyProfile } from "@/hooks/agent-query/use-my-profile";

export const RootHeader = () => {
  const t = useTranslations("RootHeader");
  const tCommon = useTranslations("Common");
  const { myProfile, isLoaded } = useMyProfile();

  return (
    <header className="flex h-12 items-center justify-between pl-5 pr-3">
      <Button
        variant="ghost"
        size="sm"
        fontSize={null}
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        className="-ml-3 gap-1.5 px-3"
      >
        <Wordmark height={15} />
        <span className="text-[14px] font-bold leading-normal text-gray-950">
          Together, CLRUNNERS!
        </span>
      </Button>
      <div className="flex items-center gap-2">
        <Button asChild variant="ghost" size="icon-sm" fontSize={null}>
          <Link href="/races/search" aria-label={t("search")}>
            <Search size={22} />
          </Link>
        </Button>
        {isLoaded && !myProfile && (
          <Button
            asChild
            variant="line"
            size="sm"
            fontSize="12_bold"
            className="h-7 w-[60px] rounded-8 px-3"
          >
            <Link href="/signin">{tCommon("login")}</Link>
          </Button>
        )}
        {myProfile && (
          <Link
            href="/my"
            aria-label={t("my")}
            className="rounded-full p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <InitialAvatar
              name={myProfile.name}
              size={30}
              className="text-[13px]"
            />
          </Link>
        )}
      </div>
    </header>
  );
};
