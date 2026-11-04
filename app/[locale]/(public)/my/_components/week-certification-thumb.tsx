import Link from "next/link";

import { CertificationCard } from "@/components/challenge/certification-card";
import { CheerEmojiTypes } from "@/core/challenge/enums";
import {
  CertificationCardData,
  MyChallengeWeekCertification,
} from "@/core/challenge/legacy-types";
import { formatMonthDayWithWeekday } from "@/util/date-util";

const TOP_REACTION_COUNT = 2;

interface WeekCertificationThumbProps {
  certification: MyChallengeWeekCertification;
  cardData: Pick<
    CertificationCardData,
    "raceShortName" | "missionDistanceKm" | "memberName"
  >;
}

export const WeekCertificationThumb = ({
  certification,
  cardData,
}: WeekCertificationThumbProps) => {
  const reactionCount = certification.reactions.reduce(
    (sum, r) => sum + r.count,
    0,
  );
  const topEmojis = [...certification.reactions]
    .sort((a, b) => b.count - a.count)
    .slice(0, TOP_REACTION_COUNT)
    .map(r => CheerEmojiTypes[r.emoji].optionLabel);

  return (
    <Link href={`/my/certifications/${certification.id}`} className="block">
      <div className="relative">
        <CertificationCard
          certification={{ ...certification, ...cardData }}
          className="aspect-[9/16]"
        />
        {reactionCount > 0 && (
          <span className="absolute bottom-1.5 right-1.5 flex items-center gap-0.5 rounded-full bg-gray-950/70 px-1.5 py-0.5 text-caption-semibold-11 tabular-nums text-white">
            {topEmojis.join("")} {reactionCount}
          </span>
        )}
      </div>
      <p className="mt-1.5 text-body-regular-12 tabular-nums text-gray-500">
        {formatMonthDayWithWeekday(certification.runDate)}
      </p>
    </Link>
  );
};
