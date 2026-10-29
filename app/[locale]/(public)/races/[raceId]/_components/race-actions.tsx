import { Bookmark } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { RaceDetail } from "@/core/race/types";
import { isRegistrationOpen } from "@/core/race/utils";

interface RaceActionsProps {
  race: RaceDetail;
  onToggleInterest: () => void;
}

export const RaceActions = ({ race, onToggleInterest }: RaceActionsProps) => {
  const t = useTranslations("RaceActions");
  const interested = race.interestedByMe;
  const canApply = isRegistrationOpen(race) && race.registrationUrl;

  return (
    <div className="grid grid-cols-2 gap-2 px-5 pt-4">
      {canApply ? (
        <Button asChild variant="ink" size="md" fontSize="16_bold">
          <a
            href={race.registrationUrl ?? undefined}
            target="_blank"
            rel="noopener noreferrer"
          >
            {t("apply")}
          </a>
        </Button>
      ) : (
        <Button variant="ink" size="md" fontSize="16_bold" disabled>
          {t("registrationClosed")}
        </Button>
      )}
      <Button
        variant={interested ? "secondary" : "line"}
        size="md"
        fontSize="16_bold"
        aria-pressed={interested}
        onClick={onToggleInterest}
      >
        {interested && <Bookmark size={18} fill="currentColor" />}
        {t(interested ? "interested" : "addInterest")}
      </Button>
    </div>
  );
};
