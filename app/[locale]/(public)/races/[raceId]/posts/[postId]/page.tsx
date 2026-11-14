"use client";

import { useState } from "react";

import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { CategoryTag } from "@/components/community/category-tag";
import {
  ContentMoreMenu,
  ContentMoreMenuItem,
} from "@/components/community/content-more-menu";
import { BottomActionBar } from "@/components/layout/bottom-action-bar";
import { NavBar } from "@/components/layout/nav-bar";
import { Loading } from "@/components/loading";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { COMMUNITY_COMMENT_MAX_LENGTH } from "@/core/community/types";
import { getCommunityContentPermission } from "@/core/community/utils";
import { getRaceBoardHref } from "@/core/race/utils";
import { useCommunityComments } from "@/hooks/agent-query/use-community-comments";
import { useCommunityPostDetail } from "@/hooks/agent-query/use-community-post-detail";
import { useDeleteCommunityContent } from "@/hooks/agent-query/use-delete-community-content";
import { useMyProfile } from "@/hooks/agent-query/use-my-profile";
import { useRaceDetail } from "@/hooks/agent-query/use-race-detail";
import { usePostViewTracking } from "@/hooks/use-post-view-tracking";
import { useRelativeTimeFormatter } from "@/hooks/use-relative-time-formatter";
import { useRequireLogin } from "@/hooks/use-require-login";
import { useScrollToHash } from "@/hooks/use-scroll-to-hash";
import { useShareCurrentPage } from "@/hooks/use-share-current-page";
import { formatDateTimeCompact } from "@/util/date-util";
import { changeFormikField } from "@/util/formik-util";

interface PendingConfirm {
  title: string;
  description: string;
  confirmLabel: string;
  destructive?: boolean;
  onConfirm: () => void;
}

const CommunityPostPage = ({
  params,
}: {
  params: { raceId: string; postId: string };
}) => {
  const t = useTranslations("PostDetail");
  const formatRelativeTime = useRelativeTimeFormatter();
  const raceId = Number(params.raceId);
  const postId = Number(params.postId);
  const enteredFromCommunity = useSearchParams().get("from") === "community";
  const { isLoggedIn, myProfile } = useMyProfile();
  const { race, isLoading: isRaceLoading } = useRaceDetail(raceId);
  const { post, isLoading } = useCommunityPostDetail(race?.communityId, postId);
  const { comments, formik, reloadComments } = useCommunityComments(
    race?.communityId,
    postId,
  );
  const { deletePost, deleteComment, isDeleting } = useDeleteCommunityContent({
    raceId,
    communityId: race?.communityId,
    postId,
    onCommentDeleted: reloadComments,
  });
  const sharePost = useShareCurrentPage(post?.title ?? "");
  const [confirm, setConfirm] = useState<PendingConfirm | null>(null);
  useScrollToHash(comments.length > 0);
  const requireLogin = useRequireLogin(t("loginReason"));
  usePostViewTracking({
    postId,
    raceId,
    category: post?.communityPostCategoryName,
    enabled: !!post,
  });

  if (!post) {
    return (
      <>
        <NavBar title={race?.name ?? t("title")} />
        {isRaceLoading || (race && isLoading) ? (
          <Loading className="flex-1" />
        ) : (
          <EmptyState
            title={t("notFoundTitle")}
            description={t("notFoundDescription")}
          />
        )}
      </>
    );
  }

  const canSubmit = formik.dirty && formik.isValid && !formik.isSubmitting;

  // 신고는 아직 서버 API 가 없어 접수 토스트만 띄우는 목업이다
  const askReport = (title: string) =>
    requireLogin(() =>
      setConfirm({
        title,
        description: t("reportDescription"),
        confirmLabel: t("confirmReport"),
        onConfirm: () => toast(t("reported")),
      }),
    );

  const getMenuItems = (
    authorId: number,
    target: "post" | "comment",
    onDelete: (asAdmin: boolean) => void,
  ): ContentMoreMenuItem[] => {
    const { canDelete, deleteAsAdmin, canReport } =
      getCommunityContentPermission(authorId, myProfile);
    const isPost = target === "post";

    return [
      ...(canDelete
        ? [
            {
              label: t("delete"),
              destructive: true,
              onSelect: () =>
                setConfirm({
                  title: t(isPost ? "deletePostTitle" : "deleteCommentTitle"),
                  description: t("deleteDescription"),
                  confirmLabel: t("confirmDelete"),
                  destructive: true,
                  onConfirm: () => onDelete(deleteAsAdmin),
                }),
            },
          ]
        : []),
      ...(canReport
        ? [
            {
              label: t("report"),
              onSelect: () =>
                askReport(t(isPost ? "reportPostTitle" : "reportCommentTitle")),
            },
          ]
        : []),
    ];
  };

  return (
    <>
      <NavBar
        title={race?.name ?? t("title")}
        right={
          <ContentMoreMenu
            label={t("more")}
            className="size-10"
            items={[
              { label: t("share"), onSelect: sharePost },
              ...getMenuItems(post.memberId, "post", deletePost),
            ]}
          />
        }
      />
      <main className="flex-1">
        <article className="grid justify-items-start gap-3.5 px-5 pt-4">
          <CategoryTag name={post.communityPostCategoryName} highlighted />
          <div className="flex items-center gap-2">
            <Avatar name={post.memberName} size={32} />
            <div className="grid">
              <span className="text-[14px] font-bold leading-normal">
                {post.memberName}
              </span>
              <span className="text-caption-regular-11 tabular-nums text-gray-400">
                {t("meta", {
                  time: formatDateTimeCompact(post.createdAt),
                  viewCount: post.viewCount,
                })}
              </span>
            </div>
          </div>
          <h2 className="text-title-bold-20">{post.title}</h2>
          <p className="w-full whitespace-pre-line break-words text-body-regular-14 text-gray-800">
            {post.content}
          </p>
          {post.imageUrls.length > 0 && (
            <div className="scrollbar-hide -mx-5 flex w-[calc(100%+40px)] gap-2 overflow-x-auto px-5">
              {post.imageUrls.map(url => (
                <img
                  key={url}
                  src={url}
                  alt=""
                  className="aspect-square w-[calc((100%-8px)/2)] shrink-0 rounded-12 bg-gray-100 object-cover"
                />
              ))}
            </div>
          )}
          {/* 커뮤니티 탭(E5-1 · E5-1-2)에서 들어온 글만 이벤트 게시판으로 가는 링크를 둔다 */}
          {enteredFromCommunity && (
            <Link
              href={getRaceBoardHref(raceId, post.communityPostCategoryId)}
              className="flex items-center gap-0.5 justify-self-end text-body-medium-12 text-gray-500"
            >
              {t("moreInfo")}
              <ChevronRight size={14} aria-hidden="true" />
            </Link>
          )}
        </article>

        <section className="mx-5 mt-3.5 border-t border-gray-100 pb-6 pt-3.5">
          <h3 className="text-[14px] font-bold tabular-nums leading-normal">
            {t("comments", { count: comments.length })}
          </h3>
          {comments.map(comment => (
            <div
              key={comment.id}
              id={`comment-${comment.id}`}
              className="flex items-start gap-2 pb-3 pt-3.5"
            >
              <div className="grid min-w-0 flex-1 gap-1">
                <div className="flex items-center gap-1.5">
                  <span className="text-[14px] font-bold leading-normal">
                    {comment.memberName}
                  </span>
                  <span className="text-caption-regular-11 text-gray-400">
                    {formatRelativeTime(comment.createdAt)}
                  </span>
                </div>
                <p className="whitespace-pre-line break-words text-body-regular-14 text-gray-800">
                  {comment.content}
                </p>
              </div>
              <ContentMoreMenu
                label={t("commentMore")}
                iconSize={18}
                className="size-6 text-gray-400"
                items={getMenuItems(comment.memberId, "comment", asAdmin =>
                  deleteComment(comment.id, asAdmin),
                )}
              />
            </div>
          ))}
        </section>
      </main>

      <BottomActionBar className="items-center pt-2.5">
        {isLoggedIn ? (
          <form
            onSubmit={formik.handleSubmit}
            className="flex flex-1 items-center gap-2"
          >
            <Input
              variant="filled"
              name="content"
              value={formik.values.content}
              onChange={e =>
                changeFormikField(formik, "content", e.target.value)
              }
              maxLength={COMMUNITY_COMMENT_MAX_LENGTH}
              placeholder={t("commentPlaceholder")}
              aria-label={t("commentLabel")}
              containerClassName="min-w-0 flex-1"
              className="h-11 rounded-12 text-body-regular-14"
            />
            <Button
              type="submit"
              variant="ink"
              fontSize="16_bold"
              disabled={!canSubmit}
              className="h-11 w-16 rounded-12 px-4 py-0"
            >
              {t("submit")}
            </Button>
          </form>
        ) : (
          <Button
            variant="secondary"
            fontSize={null}
            onClick={() => requireLogin(undefined, "comment")}
            className="h-11 flex-1 justify-start rounded-12 bg-gray-25 px-3.5 py-0 text-body-regular-14 text-gray-400"
          >
            {t("loginToComment")}
          </Button>
        )}
      </BottomActionBar>

      <ConfirmDialog
        open={confirm !== null}
        onOpenChange={open => !open && setConfirm(null)}
        title={confirm?.title ?? ""}
        cancelLabel={t("cancel")}
        confirmLabel={confirm?.confirmLabel ?? ""}
        destructive={confirm?.destructive}
        disabled={isDeleting}
        onConfirm={() => {
          confirm?.onConfirm();
          setConfirm(null);
        }}
      >
        <p className="text-center">{confirm?.description}</p>
      </ConfirmDialog>
    </>
  );
};

export default CommunityPostPage;
