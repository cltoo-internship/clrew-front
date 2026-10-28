import { Bookmark, ExternalLink } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { RaceDetail } from "@/core/race/types";
import { isRaceEnded, isRegistrationOpen } from "@/core/race/utils";

interface RaceActionsProps {
  race: RaceDetail;
  onToggleInterest: () => void;
}

export const RaceActions = ({ race, onToggleInterest }: RaceActionsProps) => {
  const t = useTranslations("RaceActions");
  const interested = race.interestedByMe;
  const canApply = isRegistrationOpen(race) && race.registrationUrl;

  return (
    <div className="grid grid-cols-[1.4fr_1fr] gap-2 px-5 pt-3.5">
      {canApply ? (
        <Button asChild variant="ink" size="md" fontSize="16_bold">
          <a
            href={race.registrationUrl ?? undefined}
            target="_blank"
            rel="noopener noreferrer"
          >
            {t("apply")} <ExternalLink size={16} />
          </a>
        </Button>
      ) : (
        <Button variant="ink" size="md" fontSize="16_bold" disabled>
          {t(isRaceEnded(race.startAt) ? "raceEnded" : "registrationClosed")}
        </Button>
      )}
      <Button
        variant={interested ? "secondary" : "line"}
        size="md"
        fontSize="16_bold"
        aria-pressed={interested}
        onClick={onToggleInterest}
      >
        <Bookmark size={18} fill={interested ? "currentColor" : "none"} />
        {t(interested ? "interested" : "addInterest")}
      </Button>
    </div>
  );
};
