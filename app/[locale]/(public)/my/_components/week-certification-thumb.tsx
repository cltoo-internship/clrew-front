import Link from "next/link";

import { CertificationCard } from "@/components/challenge/card/certification-card";
import { ReactionSummary } from "@/components/challenge/reaction-summary";
import { MyCertification } from "@/core/challenge/types";
import { formatMonthDayWithWeekday } from "@/util/date-util";

interface WeekCertificationThumbProps {
  certification: MyCertification;
}

export const WeekCertificationThumb = ({
  certification,
}: WeekCertificationThumbProps) => (
  <Link href={`/my/certifications/${certification.id}`} className="block">
    <div className="relative">
      <CertificationCard certification={certification} ratio="STORY" />
      <ReactionSummary
        reactions={certification.reactions}
        className="absolute bottom-1.5 right-[7px]"
      />
    </div>
    <p className="mt-1.5 text-caption-regular-11 tabular-nums text-gray-700">
      {formatMonthDayWithWeekday(certification.runDate)}
    </p>
  </Link>
);
