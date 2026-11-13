import { useState } from "react";

import { StatusCodes } from "http-status-codes";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { CommunityAgent } from "@/lib/agent/wrapper/community/community-agent";
import { handleApiErrorToast } from "@/util/error-utils";

interface DeleteCommunityContentOptions {
  raceId: number;
  communityId: number | undefined;
  postId: number;
  onCommentDeleted: () => void;
}

// 지운 뒤 글은 이벤트 상세(정보 나눠요 탭)로 나가고, 댓글은 목록을 다시 부른다
export function useDeleteCommunityContent({
  raceId,
  communityId,
  postId,
  onCommentDeleted,
}: DeleteCommunityContentOptions) {
  const t = useTranslations("PostDetail");
  const router = useRouter();
  const [isDeleting, setIsDeleting] = useState(false);

  const deleteContent = async (
    request: (id: number) => Promise<{ statusFlag?: boolean; error?: unknown }>,
    onDeleted: () => void,
  ) => {
    if (!communityId || isDeleting) return;
    try {
      setIsDeleting(true);
      const response = await request(communityId);

      if (response.statusFlag) {
        onDeleted();
      }

      if (response.error) {
        handleApiErrorToast(response.error, {
          [StatusCodes.NOT_FOUND]: t("alreadyDeleted"),
        });
      }
    } catch (error) {
      handleApiErrorToast(error, {
        [StatusCodes.NOT_FOUND]: t("alreadyDeleted"),
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const deletePost = (asAdmin: boolean) =>
    deleteContent(
      id =>
        asAdmin
          ? CommunityAgent.deletePostAsAdmin(id, postId)
          : CommunityAgent.deletePost(id, postId),
      () => {
        toast(t("postDeleted"));
        router.replace(`/races/${raceId}`);
      },
    );

  const deleteComment = (commentId: number, asAdmin: boolean) =>
    deleteContent(
      id =>
        asAdmin
          ? CommunityAgent.deleteCommentAsAdmin(id, postId, commentId)
          : CommunityAgent.deleteComment(id, postId, commentId),
      () => {
        toast(t("commentDeleted"));
        onCommentDeleted();
      },
    );

  return { deletePost, deleteComment, isDeleting };
}
