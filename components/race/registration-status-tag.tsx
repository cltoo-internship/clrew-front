import { useTranslations } from "next-intl";

import { Tag } from "@/components/ui/tag";
import {
  RaceRegistrationStatus,
  RaceRegistrationStatusTypes,
} from "@/core/race/enums";

export const RegistrationStatusTag = ({
  status,
}: {
  status: RaceRegistrationStatus;
}) => {
  const t = useTranslations("Enums.RaceRegistrationStatus");
  return (
    <Tag className={RaceRegistrationStatusTypes[status].tagClassName}>
      {t(status)}
    </Tag>
  );
};
