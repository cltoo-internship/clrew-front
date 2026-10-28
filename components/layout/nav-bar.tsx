"use client";

import { ChevronLeft, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

// 뒤로/닫기 모두 이전 화면으로 돌아간다 (직접 들어온 경우 홈으로)
export const BackButton = ({ icon = "back" }: { icon?: "back" | "close" }) => {
  const t = useTranslations("Common");
  const router = useRouter();
  const goBack = () =>
    window.history.length > 1 ? router.back() : router.push("/");
  const Icon = icon === "back" ? ChevronLeft : X;

  return (
    <button
      type="button"
      aria-label={t(icon)}
      onClick={goBack}
      className="grid size-11 shrink-0 place-items-center rounded-full"
    >
      <Icon size={24} strokeWidth={2} />
    </button>
  );
};

interface NavBarProps {
  title?: React.ReactNode;
  left?: "back" | "close";
  right?: React.ReactNode;
}

export const NavBar = ({ title, left = "back", right }: NavBarProps) => (
  <header className="sticky top-0 z-20 grid h-12 shrink-0 grid-cols-[48px_1fr_48px] items-center bg-white px-1">
    <BackButton icon={left} />
    <h1 className="truncate text-center text-title-semibold-17">{title}</h1>
    <div className="flex justify-end">{right}</div>
  </header>
);
