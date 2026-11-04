import { useTranslations } from "next-intl";

import { CertificationCard } from "@/components/challenge/card/certification-card";
import { ReactionSummary } from "@/components/challenge/reaction-summary";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Certification } from "@/core/challenge/types";

interface CertificationGridProps {
  certifications: Certification[];
  onSelect: (certificationId: number) => void;
}

export const CertificationGrid = ({
  certifications,
  onSelect,
}: CertificationGridProps) => {
  const t = useTranslations("CertificationGrid");

  return (
    <div className="mt-4 grid grid-cols-3 gap-1">
      {certifications.map(certification => {
        const { id, memberName, reactions } = certification;

        return (
          <Button
            key={id}
            variant="ghost"
            size={null}
            fontSize={null}
            aria-label={t("openDetail", { name: memberName ?? "" })}
            onClick={() => onSelect(id)}
            className="relative block w-full whitespace-normal text-left"
          >
            <CertificationCard certification={certification} ratio="STORY" />

            <span className="absolute left-1.5 top-1.5 flex max-w-[calc(100%-12px)] items-center gap-1 rounded-full bg-[rgba(0,0,0,0.55)] py-[3px] pl-[3px] pr-[7px]">
              <Avatar
                name={memberName ?? null}
                className="size-4 text-[8px] font-bold text-gray-950"
              />
              <span className="truncate text-[10px] font-bold text-white">
                {memberName}
              </span>
            </span>

            <ReactionSummary
              reactions={reactions}
              className="absolute bottom-1.5 right-[7px]"
            />
          </Button>
        );
      })}
    </div>
  );
};
