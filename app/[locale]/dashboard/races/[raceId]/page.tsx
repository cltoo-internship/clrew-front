"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Text } from "@/components/ui/textual";
import { RaceUpdateFormValues } from "@/core/race/types";
import { useRaceDetail } from "@/hooks/agent-query/use-race-detail";
import { useUpdateRace } from "@/hooks/agent-query/use-update-race";
import { changeFormikField, getFormikFieldError } from "@/util/formik-util";

const FIELDS: {
  name: keyof RaceUpdateFormValues;
  type: "text" | "url" | "date" | "datetime-local";
  required?: boolean;
}[] = [
  { name: "name", type: "text", required: true },
  { name: "location", type: "text", required: true },
  { name: "startAt", type: "datetime-local", required: true },
  { name: "registrationStartDate", type: "date" },
  { name: "registrationEndDate", type: "date" },
  { name: "registrationUrl", type: "url" },
  { name: "imageUrl", type: "url" },
];

const DashboardRaceEditPage = () => {
  const t = useTranslations("DashboardRaceEdit");
  const raceId = Number(useParams<{ raceId: string }>().raceId);
  const { race, isLoading } = useRaceDetail(raceId);
  const formik = useUpdateRace(raceId, race);

  if (isLoading) return null;

  if (!race) {
    return (
      <Text size="14_normal" className="text-gray-500">
        {t("notFound")}
      </Text>
    );
  }

  return (
    <form
      onSubmit={formik.handleSubmit}
      className="flex max-w-xl flex-col gap-5"
    >
      <div className="flex flex-col gap-1">
        <Link
          href="/dashboard/races"
          className="text-label-medium-13 text-gray-500 hover:underline"
        >
          {t("back")}
        </Link>
        <Text as="h1" size="24_bold">
          {t("title")}
        </Text>
        <Text size="14_normal_150%" className="text-gray-500">
          {t("description")}
        </Text>
      </div>

      {FIELDS.map(({ name, type, required }) => (
        <Input
          key={name}
          type={type}
          label={t(name)}
          requiredTag={required}
          value={formik.values[name]}
          onChange={e => changeFormikField(formik, name, e.target.value)}
          onBlur={() => formik.setFieldTouched(name, true)}
          error={getFormikFieldError(formik, name)}
        />
      ))}

      {formik.values.imageUrl && (
        <img
          src={formik.values.imageUrl}
          alt=""
          className="aspect-[22/9] w-full rounded-12 bg-gray-100 object-cover"
        />
      )}

      <div className="flex gap-2">
        <Button asChild variant="line" size="md" fontSize="14_bold">
          <Link href="/dashboard/races">{t("cancel")}</Link>
        </Button>
        <Button
          type="submit"
          variant="ink"
          size="md"
          fontSize="14_bold"
          disabled={!formik.dirty || !formik.isValid || formik.isSubmitting}
        >
          {t("save")}
        </Button>
      </div>
    </form>
  );
};

export default DashboardRaceEditPage;
