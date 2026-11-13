"use client";

import { Info, Plus, X } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";

import { BottomActionBar } from "@/components/layout/bottom-action-bar";
import { NavBar } from "@/components/layout/nav-bar";
import { Loading } from "@/components/loading";
import { DdayBadge } from "@/components/race/dday-badge";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { ImagePicker } from "@/components/ui/image-picker";
import { Input } from "@/components/ui/input";
import { Notice } from "@/components/ui/notice";
import { Textarea } from "@/components/ui/textarea";
import {
  COMMUNITY_POST_CONTENT_MAX_LENGTH,
  COMMUNITY_POST_TITLE_MAX_LENGTH,
  REVIEW_POST_IMAGE_MAX_COUNT,
  REVIEW_POST_IMAGE_MIN_COUNT,
} from "@/core/community/types";
import { isReviewOpen } from "@/core/race/utils";
import { useCommunityPostCategories } from "@/hooks/agent-query/use-community-post-categories";
import { useCreateCommunityPost } from "@/hooks/agent-query/use-create-community-post";
import { useRaceDetail } from "@/hooks/agent-query/use-race-detail";
import { useObjectUrl } from "@/hooks/use-object-url";
import { useRequireLoginPage } from "@/hooks/use-require-login-page";
import { changeFormikField } from "@/util/formik-util";

const PhotoThumb = ({
  file,
  onRemove,
}: {
  file: File;
  onRemove: () => void;
}) => {
  const t = useTranslations("PostNew");
  const url = useObjectUrl(file);
  return (
    <div className="relative size-[84px] overflow-hidden rounded-12 bg-gray-100">
      {url && <img src={url} alt="" className="size-full object-cover" />}
      <Button
        variant="ink"
        size="icon-xs"
        aria-label={t("removePhoto")}
        onClick={onRemove}
        className="absolute right-1 top-1"
      >
        <X size={12} strokeWidth={3} />
      </Button>
    </div>
  );
};

const LABEL_CLASS_NAME =
  "mb-4 block text-[14px] font-bold leading-normal text-gray-700";

const CommunityPostNewPage = ({ params }: { params: { raceId: string } }) => {
  const t = useTranslations("PostNew");
  const raceId = Number(params.raceId);
  const initialCategoryId = Number(useSearchParams().get("categoryId")) || null;
  const { isReady } = useRequireLoginPage();
  const { race } = useRaceDetail(raceId);
  const { categories } = useCommunityPostCategories(race?.communityId);
  const reviewCategory = categories.find(c => c.afterRaceOnly);
  const formik = useCreateCommunityPost({
    raceId,
    communityId: race?.communityId,
    reviewCategoryId: reviewCategory?.id,
    initialCategoryId,
    categories,
  });

  if (!isReady || !race) {
    return (
      <>
        <NavBar title={t("title")} />
        <Loading className="flex-1" />
      </>
    );
  }

  const { values } = formik;
  const reviewOpen = isReviewOpen(race.startAt);
  const isReview =
    !!reviewCategory && values.communityPostCategoryId === reviewCategory.id;

  return (
    <>
      <NavBar title={t("title")} />
      <form
        id="post-form"
        onSubmit={formik.handleSubmit}
        className="grid flex-1 content-start gap-4 px-5 pb-6 pt-4"
      >
        <section>
          <h3 className={LABEL_CLASS_NAME}>{t("eventLabel")}</h3>
          {/* 진입한 이벤트로 자동 지정되어 바꿀 수 없다 (E3 692:287) */}
          <div className="flex items-center gap-2 rounded-12 bg-gray-50 px-3.5 py-3">
            <DdayBadge startAt={race.startAt} />
            <p className="min-w-0 flex-1 text-[14px] font-bold leading-normal text-gray-950">
              {race.name}
            </p>
            <span className="shrink-0 text-body-regular-12 text-gray-500">
              {t("board")}
            </span>
          </div>
        </section>

        <fieldset>
          <legend className={LABEL_CLASS_NAME}>{t("category")}</legend>
          <div className="flex flex-wrap gap-2">
            {categories.map(category => (
              <Chip
                key={category.id}
                variant="soft"
                disabled={category.afterRaceOnly && !reviewOpen}
                selected={values.communityPostCategoryId === category.id}
                onClick={() =>
                  changeFormikField(
                    formik,
                    "communityPostCategoryId",
                    category.id,
                  )
                }
              >
                {category.name}
              </Chip>
            ))}
          </div>
          {reviewCategory && !reviewOpen && (
            <p className="mt-2 text-body-regular-12 text-gray-500">
              {t("reviewLockedHint")}
            </p>
          )}
        </fieldset>

        <label>
          <span className={LABEL_CLASS_NAME}>{t("titleLabel")}</span>
          <Input
            variant="filled"
            name="title"
            value={values.title}
            onChange={e => changeFormikField(formik, "title", e.target.value)}
            maxLength={COMMUNITY_POST_TITLE_MAX_LENGTH}
            placeholder={t("titlePlaceholder")}
            className="pr-16"
            rightElement={
              <span className="text-body-regular-12 tabular-nums text-gray-400">
                {values.title.length}/{COMMUNITY_POST_TITLE_MAX_LENGTH}
              </span>
            }
          />
        </label>

        <label>
          <span className={LABEL_CLASS_NAME}>{t("contentLabel")}</span>
          <Textarea
            name="content"
            value={values.content}
            onChange={e => changeFormikField(formik, "content", e.target.value)}
            maxLength={COMMUNITY_POST_CONTENT_MAX_LENGTH}
            placeholder={t("contentPlaceholder")}
            className="min-h-[140px]"
          />
        </label>

        {isReview && (
          <section>
            <h3 className={LABEL_CLASS_NAME}>
              {t("photosLabel", {
                min: REVIEW_POST_IMAGE_MIN_COUNT,
                max: REVIEW_POST_IMAGE_MAX_COUNT,
              })}
            </h3>
            <div className="flex gap-2">
              {values.images.map((file, index) => (
                <PhotoThumb
                  key={`${file.name}-${index}`}
                  file={file}
                  onRemove={() =>
                    changeFormikField(
                      formik,
                      "images",
                      values.images.filter((_, i) => i !== index),
                    )
                  }
                />
              ))}
              {Array.from(
                {
                  length: REVIEW_POST_IMAGE_MAX_COUNT - values.images.length,
                },
                (_, slot) => (
                  <ImagePicker
                    key={slot}
                    aria-label={t("addPhoto")}
                    onSelect={file =>
                      changeFormikField(formik, "images", [
                        ...values.images,
                        file,
                      ])
                    }
                    className="grid size-[84px] place-items-center rounded-12 border border-dashed border-gray-300 bg-gray-25 text-gray-400"
                  >
                    <Plus size={22} strokeWidth={1.5} />
                  </ImagePicker>
                ),
              )}
            </div>
            <p className="mt-4 text-body-regular-12 text-gray-500">
              {t("photosHint")}
            </p>
            <Notice icon={Info} className="mt-4 p-3">
              {t("privacyNotice")}
            </Notice>
          </section>
        )}
      </form>

      <BottomActionBar>
        <Button
          type="submit"
          form="post-form"
          variant="ink"
          size="lg"
          className="h-[52px] rounded-12 disabled:bg-gray-100 disabled:text-white"
          disabled={!formik.isValid || formik.isSubmitting}
        >
          {t("submit")}
        </Button>
      </BottomActionBar>
    </>
  );
};

export default CommunityPostNewPage;
