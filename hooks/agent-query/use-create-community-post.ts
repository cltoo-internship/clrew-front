import { useMemo } from "react";

import { useFormik } from "formik";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import * as yup from "yup";

import { showActionToast } from "@/components/ui/action-toast";
import {
  COMMUNITY_POST_CONTENT_MAX_LENGTH,
  COMMUNITY_POST_TITLE_MAX_LENGTH,
  CommunityPostFormValues,
  REVIEW_POST_IMAGE_MAX_COUNT,
  REVIEW_POST_IMAGE_MIN_COUNT,
} from "@/core/community/types";
import { CommunityAgent } from "@/lib/agent/wrapper/community/community-agent";
import { trackEvent } from "@/util/analytics-util";
import { logErrorSafely } from "@/util/error-utils";
import { takePendingAnalyticsContext } from "@/util/sessionstorage/analytics-sessionstorage";

// E2-1: 등록 완료 토스트는 2초 뒤 사라지고 누르면 바로 닫힌다
const CREATED_TOAST_DURATION_MS = 2000;

interface CreateCommunityPostOptions {
  raceId: number;
  communityId: number | undefined;
  reviewCategoryId: number | undefined;
  initialCategoryId: number | null;
  // GA 에 말머리 이름으로 보낸다
  categories?: { id: number; name: string }[];
}

export function useCreateCommunityPost({
  raceId,
  communityId,
  reviewCategoryId,
  initialCategoryId,
  categories = [],
}: CreateCommunityPostOptions) {
  const t = useTranslations("Validation");
  const tPost = useTranslations("PostNew");
  const router = useRouter();

  // 실패 원인은 콘솔에만 남기고 화면에는 서버 문구 대신 고정 문구를 띄운다(D9). 작성 화면에 머물러 입력 내용이 남는다
  const failCreate = (error: unknown) => {
    logErrorSafely(error);
    showActionToast({ tone: "error", title: tPost("createFailedToast") });
  };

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
          images: communityPostCategoryId === reviewCategoryId ? images : [],
        });

        if (response.data) {
          trackEvent("create_post", {
            race_id: raceId,
            category_id: communityPostCategoryId,
          });
          trackEvent("post_submit", {
            category:
              categories.find(({ id }) => id === communityPostCategoryId)
                ?.name ?? String(communityPostCategoryId),
            photo_count:
              communityPostCategoryId === reviewCategoryId ? images.length : 0,
            entry: takePendingAnalyticsContext("postCreateEntry") ?? "E1",
            event_id: raceId,
          });
          // sonner 는 루트 레이아웃에 있어 상세로 이동한 뒤에도 토스트가 남는다
          showActionToast({
            tone: "success",
            title: tPost("createdToast"),
            duration: CREATED_TOAST_DURATION_MS,
            dismissOnTap: true,
          });
          router.replace(
            `/races/${raceId}/posts/${response.data.communityPostId}`,
          );
        }

        if (response.error) {
          failCreate(response.error);
        }
      } catch (error) {
        failCreate(error);
      }
    },
  });
}
