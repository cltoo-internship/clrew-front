import { useMemo } from "react";

import { useFormik } from "formik";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import * as yup from "yup";

import {
  COMMUNITY_POST_CONTENT_MAX_LENGTH,
  COMMUNITY_POST_TITLE_MAX_LENGTH,
} from "@/core/community/types";
import { CommunityAgent } from "@/lib/agent/wrapper/community/community-agent";
import { handleApiErrorToast } from "@/util/error-utils";

interface CommunityPostFormValues {
  communityPostCategoryId: number | null;
  title: string;
  content: string;
}

export function useCreateCommunityPost(
  raceId: number,
  communityId: number | undefined,
) {
  const t = useTranslations("Validation");
  const router = useRouter();

  // 와이어프레임 기준 말머리·제목·본문 셋 다 필수 (백엔드는 말머리 선택)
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
      }),
    [t],
  );

  return useFormik<CommunityPostFormValues>({
    initialValues: { communityPostCategoryId: null, title: "", content: "" },
    validationSchema: postSchema,
    validateOnMount: true,
    onSubmit: async values => {
      if (!communityId) return;
      try {
        const response = await CommunityAgent.createPost(communityId, values);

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
