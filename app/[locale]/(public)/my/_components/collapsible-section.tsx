"use client";

import { useState } from "react";

import { ChevronDown } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { cn } from "@/util/other-utils";

interface CollapsibleSectionProps {
  title: string;
  count: number;
  children: React.ReactNode;
}

export const CollapsibleSection = ({
  title,
  count,
  children,
}: CollapsibleSectionProps) => {
  const t = useTranslations("My");
  const [isOpen, setIsOpen] = useState(false);

  return (
    <section className="border-t border-gray-100 pt-5">
      <div className="flex items-center justify-between">
        <h2 className="text-title-bold-18">
          {title} <span className="tabular-nums text-gray-500">{count}</span>
        </h2>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-expanded={isOpen}
          aria-label={t(isOpen ? "collapse" : "expand", { title })}
          onClick={() => setIsOpen(open => !open)}
        >
          <ChevronDown
            size={20}
            className={cn("transition-transform", isOpen && "rotate-180")}
          />
        </Button>
      </div>
      {isOpen && children}
    </section>
  );
};
