"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useRecoilState } from "recoil";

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
    <Dialog.Root open={open} onOpenChange={next => !next && close()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-[rgba(2,2,2,0.45)] data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <Dialog.Content className="fixed inset-x-0 bottom-0 z-50 mx-auto w-full max-w-[480px] rounded-t-24 bg-white px-5 pb-10 pt-2 data-[state=open]:animate-in data-[state=open]:slide-in-from-bottom">
          <div className="mx-auto mb-1 mt-2 h-[5px] w-9 rounded-full bg-gray-200" />
          <div className="pb-[22px] pt-[18px] text-center">
            <Dialog.Title className="text-title-bold-20">
              {t("title")}
            </Dialog.Title>
            <Dialog.Description className="mt-1.5 text-body-regular-15 text-gray-500">
              {reason}
            </Dialog.Description>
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
          <Dialog.Close className="mx-auto mt-3 block h-9 text-label-medium-14 text-gray-500">
            {t("keepBrowsing")}
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};
