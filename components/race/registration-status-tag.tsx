import { useTranslations } from "next-intl";

import { Tag } from "@/components/ui/tag";
import {
  RaceRegistrationStatus,
  RaceRegistrationStatusTypes,
} from "@/core/race/enums";
import { cn } from "@/util/other-utils";

export const RegistrationStatusTag = ({
  status,
}: {
  status: RaceRegistrationStatus;
}) => {
  const t = useTranslations("Enums.RaceRegistrationStatus");
  return (
    <Tag
      className={cn(
        "h-auto py-0.5 text-[11px] font-medium leading-[1.5]",
        RaceRegistrationStatusTypes[status].tagClassName,
      )}
    >
      {t(status)}
    </Tag>
  );
};
