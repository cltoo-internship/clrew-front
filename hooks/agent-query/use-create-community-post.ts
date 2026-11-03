import { useMemo } from "react";

import { useFormik } from "formik";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import * as yup from "yup";

import {
  COMMUNITY_POST_CONTENT_MAX_LENGTH,
  COMMUNITY_POST_TITLE_MAX_LENGTH,
  CommunityPostFormValues,
  REVIEW_POST_IMAGE_MAX_COUNT,
  REVIEW_POST_IMAGE_MIN_COUNT,
} from "@/core/community/types";
import { CommunityAgent } from "@/lib/agent/wrapper/community/community-agent";
import { handleApiErrorToast } from "@/util/error-utils";

interface CreateCommunityPostOptions {
  raceId: number;
  communityId: number | undefined;
  reviewCategoryId: number | undefined;
  initialCategoryId: number | null;
}

export function useCreateCommunityPost({
  raceId,
  communityId,
  reviewCategoryId,
  initialCategoryId,
}: CreateCommunityPostOptions) {
  const t = useTranslations("Validation");
  const router = useRouter();

  // 말머리 · 제목 · 본문 모두 필수다
  const postSchema = useMemo(
    () =>
      yup.object({
        communityPostCategoryId: yup
          .number()
          .nullable()
          .required(t("categoryRequired")),
        title: yup
          .string()
          .trim()
          .required(t("titleRequired"))
          .max(
            COMMUNITY_POST_TITLE_MAX_LENGTH,
            t("titleTooLong", { max: COMMUNITY_POST_TITLE_MAX_LENGTH }),
          ),
        content: yup
          .string()
          .trim()
          .required(t("contentRequired"))
          .max(
            COMMUNITY_POST_CONTENT_MAX_LENGTH,
            t("contentTooLong", { max: COMMUNITY_POST_CONTENT_MAX_LENGTH }),
          ),
        images: yup.array().test(
          "review-images",
          t("reviewImagesRequired", {
            min: REVIEW_POST_IMAGE_MIN_COUNT,
            max: REVIEW_POST_IMAGE_MAX_COUNT,
          }),
          (images = [], { parent }) =>
            parent.communityPostCategoryId !== reviewCategoryId ||
            (images.length >= REVIEW_POST_IMAGE_MIN_COUNT &&
              images.length <= REVIEW_POST_IMAGE_MAX_COUNT),
        ),
      }),
    [t, reviewCategoryId],
  );

  return useFormik<CommunityPostFormValues>({
    initialValues: {
      communityPostCategoryId: initialCategoryId,
      title: "",
      content: "",
      images: [],
    },
    validationSchema: postSchema,
    validateOnMount: true,
    onSubmit: async ({ communityPostCategoryId, title, content, images }) => {
      if (!communityId || communityPostCategoryId === null) return;
      try {
        const response = await CommunityAgent.createPost(communityId, {
          communityPostCategoryId,
          title,
          content,
          images:
            communityPostCategoryId === reviewCategoryId ? images : [],
        });

        if (response.data) {
          router.replace(
            `/races/${raceId}/posts/${response.data.communityPostId}`,
          );
        }

        if (response.error) {
          handleApiErrorToast(response.error);
        }
      } catch (error) {
        handleApiErrorToast(error);
      }
    },
  });
}
