"use client";

import { useState } from "react";

import { X } from "lucide-react";
import { useTranslations } from "next-intl";

import {
  BottomSheet,
  BottomSheetClose,
  BottomSheetContent,
  BottomSheetTitle,
} from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { cn } from "@/util/other-utils";

const TERMS_TABS = ["privacy", "service"] as const;
type TermsTab = (typeof TERMS_TABS)[number];

const PRIVACY_SECTIONS = ["items", "purpose", "period", "refusal"] as const;

const SERVICE_ARTICLES = [
  "purpose",
  "definitions",
  "notice",
  "account",
  "services",
  "external",
  "challenge",
  "card",
  "content",
  "prohibited",
  "restriction",
  "change",
  "termination",
  "disclaimer",
  "privacy",
  "marketing",
  "law",
] as const;

interface TermsSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAgree: () => void;
}

// 회원가입 [필수] 약관 원문 시트(S2-1). 동의 여부는 아직 서버에 저장하지 않는다
export const TermsSheet = ({
  open,
  onOpenChange,
  onAgree,
}: TermsSheetProps) => {
  const t = useTranslations("TermsSheet");
  const [tab, setTab] = useState<TermsTab>("privacy");

  const agree = () => {
    onAgree();
    onOpenChange(false);
  };

  return (
    <BottomSheet open={open} onOpenChange={onOpenChange}>
      <BottomSheetContent
        aria-describedby={undefined}
        className="flex max-h-[85dvh] flex-col gap-3.5 pb-[34px]"
      >
        <div className="flex items-center justify-between gap-2">
          <BottomSheetTitle className="text-title-bold-16">
            {t("title")}
          </BottomSheetTitle>
          <BottomSheetClose asChild>
            <Button
              variant="ghost"
              size="icon-sm"
              fontSize={null}
              aria-label={t("close")}
              className="-mr-1.5 text-gray-500"
            >
              <X size={20} />
            </Button>
          </BottomSheetClose>
        </div>

        <div role="tablist" className="flex gap-4">
          {TERMS_TABS.map(value => {
            const selected = tab === value;
            return (
              <button
                key={value}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setTab(value)}
                className={cn(
                  selected
                    ? "text-label-semibold-13 text-gray-950"
                    : "text-label-medium-13 text-gray-500",
                )}
              >
                {t(`tabs.${value}`)}
              </button>
            );
          })}
        </div>

        <div
          role="tabpanel"
          className="min-h-0 flex-1 overflow-y-auto rounded-12 bg-gray-50 p-4 text-body-regular-12 text-gray-700"
        >
          {tab === "privacy" ? (
            <div className="grid gap-2.5">
              <p className="text-title-semibold-14 text-gray-950">
                {t("privacy.title")}
              </p>
              <p>{t("privacy.intro")}</p>
              {PRIVACY_SECTIONS.map(section => (
                <p key={section}>
                  {t(`privacy.sections.${section}.title`)}
                  <br />
                  {t(`privacy.sections.${section}.body`)}
                </p>
              ))}
            </div>
          ) : (
            <div className="grid gap-2.5">
              <p className="text-title-semibold-14 text-gray-950">
                {t("service.title")}
              </p>
              <p>{t("service.intro")}</p>
              {SERVICE_ARTICLES.map(article => (
                <p key={article}>
                  {t(`service.articles.${article}.title`)}
                  <br />
                  <span className="whitespace-pre-line">
                    {t(`service.articles.${article}.body`)}
                  </span>
                </p>
              ))}
              <p className="whitespace-pre-line">{t("service.effective")}</p>
            </div>
          )}
        </div>

        <Button variant="ink" size="cta" className="shrink-0" onClick={agree}>
          {t("agree")}
        </Button>
      </BottomSheetContent>
    </BottomSheet>
  );
};
