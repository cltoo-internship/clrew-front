"use client";

import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { Search } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";

import { Wordmark } from "@/components/layout/wordmark";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useMyProfile } from "@/hooks/agent-query/use-my-profile";

export const RootHeader = () => {
  const t = useTranslations("RootHeader");
  const tCommon = useTranslations("Common");
  const { myProfile, isLoaded, signOut } = useMyProfile();

  return (
    <header className="flex min-h-14 items-center justify-between py-1.5 pl-5 pr-3">
      <Button
        variant="ghost"
        size="sm"
        fontSize={null}
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        className="-ml-3.5"
      >
        <Wordmark />
      </Button>
      <div className="flex items-center gap-2">
        <Button asChild variant="ghost" size="icon-sm" fontSize={null}>
          <Link href="/races/search" aria-label={t("search")}>
            <Search size={22} />
          </Link>
        </Button>
        {isLoaded && !myProfile && (
          <Button asChild variant="line" size="sm" fontSize="14_bold">
            <Link href="/signin">{tCommon("login")}</Link>
          </Button>
        )}
        {myProfile && (
          <DropdownMenu.Root>
            <DropdownMenu.Trigger
              aria-label={t("myMenu")}
              className="rounded-full p-1"
            >
              <Avatar
                name={myProfile.name}
                className="size-8 text-label-semibold-13"
              />
            </DropdownMenu.Trigger>
            <DropdownMenu.Portal>
              <DropdownMenu.Content
                align="end"
                sideOffset={4}
                className="z-50 min-w-36 rounded-12 bg-white p-1 shadow-lg"
              >
                <DropdownMenu.Label className="px-3 py-2 text-label-semibold-12 text-gray-500">
                  {t("memberName", { name: myProfile.name })}
                </DropdownMenu.Label>
                <DropdownMenu.Item
                  asChild
                  className="block cursor-pointer rounded-8 px-3 py-2 text-label-medium-14 outline-none data-[highlighted]:bg-gray-50"
                >
                  <Link href="/my">{t("my")}</Link>
                </DropdownMenu.Item>
                <DropdownMenu.Item
                  onSelect={signOut}
                  className="cursor-pointer rounded-8 px-3 py-2 text-label-medium-14 outline-none data-[highlighted]:bg-gray-50"
                >
                  {t("logout")}
                </DropdownMenu.Item>
              </DropdownMenu.Content>
            </DropdownMenu.Portal>
          </DropdownMenu.Root>
        )}
      </div>
    </header>
  );
};
