"use client";

import { Info, Lock } from "lucide-react";
import { useTranslations } from "next-intl";

import { BottomActionBar } from "@/components/layout/bottom-action-bar";
import { NavBar } from "@/components/layout/nav-bar";
import { Loading } from "@/components/loading";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { Notice } from "@/components/ui/notice";
import {
  COMMUNITY_POST_CONTENT_MAX_LENGTH,
  COMMUNITY_POST_TITLE_MAX_LENGTH,
  CommunityPostCategory,
} from "@/core/community/types";
import { isRaceEnded } from "@/core/race/utils";
import { useCommunityPostCategories } from "@/hooks/agent-query/use-community-post-categories";
import { useCreateCommunityPost } from "@/hooks/agent-query/use-create-community-post";
import { useRaceDetail } from "@/hooks/agent-query/use-race-detail";
import { useRequireLoginPage } from "@/hooks/use-require-login-page";
import { formatMonthDayWithWeekday } from "@/util/date-util";
import { changeFormikField } from "@/util/formik-util";

const CommunityPostNewPage = ({ params }: { params: { raceId: string } }) => {
  const t = useTranslations("PostNew");
  const raceId = Number(params.raceId);
  const { isReady } = useRequireLoginPage();
  const { race } = useRaceDetail(raceId);
  const { categories } = useCommunityPostCategories(race?.communityId);
  const formik = useCreateCommunityPost(raceId, race?.communityId);

  if (!isReady || !race) {
    return (
      <>
        <NavBar left="close" title={t("title")} />
        <Loading className="flex-1" />
      </>
    );
  }

  const ended = isRaceEnded(race.startAt);
  const isLocked = (category: CommunityPostCategory) =>
    category.afterRaceOnly && !ended;
  const lockedCategory = categories.find(isLocked);

  return (
    <>
      <NavBar left="close" title={t("title")} />
      <form
        id="post-form"
        onSubmit={formik.handleSubmit}
        className="flex-1 px-5 pb-5"
      >
        <p className="pt-1 text-label-semibold-12 text-gray-500">
          {t("board", { raceName: race.name })}
        </p>

        <fieldset className="mt-4">
          <legend className="mb-2 text-title-semibold-14 text-gray-800">
            {t("category")}
          </legend>
          <div className="flex flex-wrap gap-2">
            {categories.map(category => {
              const locked = isLocked(category);
              return (
                <Chip
                  key={category.id}
                  disabled={locked}
                  selected={
                    formik.values.communityPostCategoryId === category.id
                  }
                  onClick={() =>
                    changeFormikField(
                      formik,
                      "communityPostCategoryId",
                      category.id,
                    )
                  }
                >
                  {category.name}
                  {locked && <Lock size={13} />}
                </Chip>
              );
            })}
          </div>
          {lockedCategory && (
            <p className="mt-2 text-body-regular-12 text-gray-500">
              {t("lockedCategory", {
                category: lockedCategory.name,
                date: formatMonthDayWithWeekday(race.startAt),
              })}
            </p>
          )}
        </fieldset>

        <div className="mt-5">
          <label className="flex h-[52px] items-center gap-2 rounded-8 border border-gray-200 px-3.5 focus-within:border-gray-950">
            <input
              name="title"
              value={formik.values.title}
              onChange={e => changeFormikField(formik, "title", e.target.value)}
              maxLength={COMMUNITY_POST_TITLE_MAX_LENGTH}
              placeholder={t("titlePlaceholder")}
              aria-label={t("titlePlaceholder")}
              className="min-w-0 flex-1 bg-transparent text-title-semibold-16 outline-none placeholder:text-gray-300"
            />
            <span className="text-body-regular-12 tabular-nums text-gray-400">
              {formik.values.title.length}/{COMMUNITY_POST_TITLE_MAX_LENGTH}
            </span>
          </label>
          <textarea
            name="content"
            value={formik.values.content}
            onChange={e => changeFormikField(formik, "content", e.target.value)}
            maxLength={COMMUNITY_POST_CONTENT_MAX_LENGTH}
            placeholder={t("contentPlaceholder")}
            aria-label={t("contentLabel")}
            className="mt-2.5 block min-h-[220px] w-full resize-none rounded-8 border border-gray-200 p-3.5 text-body-regular-15 leading-relaxed outline-none placeholder:text-gray-300 focus:border-gray-950"
          />
        </div>

        <Notice icon={Info} className="mt-3">
          {t("privacyNotice")}
        </Notice>
      </form>

      <BottomActionBar>
        <Button
          type="submit"
          form="post-form"
          variant="ink"
          size="lg"
          disabled={!formik.isValid || formik.isSubmitting}
        >
          {t("submit")}
        </Button>
      </BottomActionBar>
    </>
  );
};

export default CommunityPostNewPage;
