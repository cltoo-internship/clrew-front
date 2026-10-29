"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useRecoilState } from "recoil";

import {
  BottomSheet,
  BottomSheetClose,
  BottomSheetContent,
  BottomSheetDescription,
  BottomSheetTitle,
} from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { loginSheetState } from "@/recoil/login-sheet";
import { getAuthPath, getPathWithQuery } from "@/util/redirect-util";

// (public)/layout.tsx 에 한 번만 두고 useRequireLogin 으로 연다
export const LoginSheet = () => {
  const t = useTranslations("LoginSheet");
  const tCommon = useTranslations("Common");
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [{ open, reason }, setSheet] = useRecoilState(loginSheetState);

  const close = () => setSheet({ open: false, reason: "" });
  const moveTo = (path: "/signin" | "/signup") => {
    close();
    router.push(getAuthPath(path, getPathWithQuery(pathname, searchParams)));
  };

  return (
    <BottomSheet open={open} onOpenChange={next => !next && close()}>
      <BottomSheetContent>
        <div className="pb-6 pt-5 text-center">
          <BottomSheetTitle className="text-title-bold-20">
            {t("title")}
          </BottomSheetTitle>
          <BottomSheetDescription className="mt-1.5 text-body-regular-15 text-gray-500">
            {reason}
          </BottomSheetDescription>
        </div>
        <div className="flex flex-col gap-2.5">
          <Button variant="ink" size="lg" onClick={() => moveTo("/signin")}>
            {tCommon("loginAction")}
          </Button>
          <Button
            variant="secondary"
            size="lg"
            onClick={() => moveTo("/signup")}
          >
            {tCommon("signupAction")}
          </Button>
        </div>
        <BottomSheetClose asChild>
          <Button
            variant="ghost"
            size="sm"
            fontSize={null}
            className="mx-auto mt-3 flex text-label-medium-14 text-gray-500"
          >
            {t("keepBrowsing")}
          </Button>
        </BottomSheetClose>
      </BottomSheetContent>
    </BottomSheet>
  );
};
