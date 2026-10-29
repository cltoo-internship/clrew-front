"use client";

import { ChevronLeft, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { cn } from "@/util/other-utils";

interface BackButtonProps {
  icon?: "back" | "close";
  onBack?: () => void;
}

// 뒤로/닫기 모두 이전 화면으로 돌아간다 (직접 들어온 경우 홈으로)
export const BackButton = ({ icon = "back", onBack }: BackButtonProps) => {
  const t = useTranslations("Common");
  const router = useRouter();
  const goBack = () =>
    window.history.length > 1 ? router.back() : router.push("/");
  const Icon = icon === "back" ? ChevronLeft : X;

  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={t(icon)}
      onClick={onBack ?? goBack}
    >
      <Icon size={24} strokeWidth={2} />
    </Button>
  );
};

interface NavBarProps {
  title?: React.ReactNode;
  left?: "back" | "close";
  right?: React.ReactNode;
  onBack?: () => void;
  className?: string;
}

export const NavBar = ({
  title,
  left = "back",
  right,
  onBack,
  className,
}: NavBarProps) => (
  <header
    className={cn(
      "sticky top-0 z-20 grid h-12 shrink-0 grid-cols-[theme(spacing.12)_1fr_theme(spacing.12)] items-center bg-white px-1",
      className,
    )}
  >
    <BackButton icon={left} onBack={onBack} />
    <h1 className="truncate text-center text-title-semibold-17">{title}</h1>
    <div className="flex justify-end">{right}</div>
  </header>
);
