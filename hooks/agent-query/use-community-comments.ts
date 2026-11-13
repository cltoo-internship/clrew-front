import { useCallback, useEffect, useMemo, useState } from "react";

import { useFormik } from "formik";
import { useTranslations } from "next-intl";
import * as yup from "yup";

import {
  COMMUNITY_COMMENT_MAX_LENGTH,
  CommunityComment,
  CommunityCommentRequest,
} from "@/core/community/types";
import { CommunityAgent } from "@/lib/agent/wrapper/community/community-agent";
import { trackEvent } from "@/util/analytics-util";
import { handleApiErrorToast } from "@/util/error-utils";

export function useCommunityComments(
  communityId: number | undefined,
  postId: number,
) {
  const t = useTranslations("Validation");
  const [comments, setComments] = useState<CommunityComment[]>([]);

  const commentSchema = useMemo(
    () =>
      yup.object({
        content: yup
          .string()
          .trim()
          .required(t("commentRequired"))
          .max(
            COMMUNITY_COMMENT_MAX_LENGTH,
            t("commentTooLong", { max: COMMUNITY_COMMENT_MAX_LENGTH }),
          ),
      }),
    [t],
  );

  const fetchComments = useCallback(
    async (id: number) => {
      try {
        const response = await CommunityAgent.getComments(id, postId);

        if (response.data) {
          setComments(response.data);
        }

        if (response.error) {
          handleApiErrorToast(response.error);
        }
      } catch (error) {
        handleApiErrorToast(error);
      }
    },
    [postId],
  );

  useEffect(() => {
    if (communityId) fetchComments(communityId);
  }, [communityId, fetchComments]);

  const formik = useFormik<CommunityCommentRequest>({
    initialValues: { content: "" },
    validationSchema: commentSchema,
    onSubmit: async (values, { resetForm }) => {
      if (!communityId) return;
      try {
        const response = await CommunityAgent.createComment(
          communityId,
          postId,
          values,
        );

        if (response.data) {
          trackEvent("create_comment", {
            community_id: communityId,
            post_id: postId,
          });
          trackEvent("comment_submit", { post_id: postId });
          resetForm();
          await fetchComments(communityId);
        }

        if (response.error) {
          handleApiErrorToast(response.error);
        }
      } catch (error) {
        handleApiErrorToast(error);
      }
    },
  });

  const reloadComments = useCallback(async () => {
    if (communityId) await fetchComments(communityId);
  }, [communityId, fetchComments]);

  return { comments, formik, reloadComments };
}
