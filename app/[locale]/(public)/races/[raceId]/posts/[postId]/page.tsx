"use client";

import { Send } from "lucide-react";
import { useTranslations } from "next-intl";

import { CategoryTag } from "@/components/community/category-tag";
import { BottomActionBar } from "@/components/layout/bottom-action-bar";
import { NavBar } from "@/components/layout/nav-bar";
import { Loading } from "@/components/loading";
import { Avatar } from "@/components/ui/avatar";
import { EmptyState } from "@/components/ui/empty-state";
import { COMMUNITY_COMMENT_MAX_LENGTH } from "@/core/community/types";
import { useCommunityComments } from "@/hooks/agent-query/use-community-comments";
import { useCommunityPostDetail } from "@/hooks/agent-query/use-community-post-detail";
import { useMyProfile } from "@/hooks/agent-query/use-my-profile";
import { useRaceDetail } from "@/hooks/agent-query/use-race-detail";
import { useRelativeTimeFormatter } from "@/hooks/use-relative-time-formatter";
import { useRequireLogin } from "@/hooks/use-require-login";
import { changeFormikField } from "@/util/formik-util";
import { cn } from "@/util/other-utils";

const CommunityPostPage = ({
  params,
}: {
  params: { raceId: string; postId: string };
}) => {
  const t = useTranslations("PostDetail");
  const formatRelativeTime = useRelativeTimeFormatter();
  const postId = Number(params.postId);
  const { isLoggedIn } = useMyProfile();
  const { race, isLoading: isRaceLoading } = useRaceDetail(
    Number(params.raceId),
  );
  const { post, isLoading } = useCommunityPostDetail(race?.communityId, postId);
  const { comments, formik } = useCommunityComments(race?.communityId, postId);
  const requireLogin = useRequireLogin(t("loginReason"));

  if (!post) {
    return (
      <>
        <NavBar title={race?.shortName} />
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

  return (
    <>
      <NavBar title={race?.shortName} />
      <main className="flex-1">
        <article className="px-5 pt-2">
          <CategoryTag name={post.communityPostCategoryName} />
          <h2 className="mb-2.5 mt-2 text-title-bold-20">{post.title}</h2>
          <div className="flex items-center gap-2">
            <Avatar name={post.memberName} />
            <span className="text-title-semibold-14">{post.memberName}</span>
            <span className="text-body-regular-12 tabular-nums text-gray-500">
              {t("meta", {
                time: formatRelativeTime(post.createdAt),
                viewCount: post.viewCount,
              })}
            </span>
          </div>
          <p className="mt-4 whitespace-pre-line text-body-regular-16">
            {post.content}
          </p>
        </article>

        <div className="mt-6 h-2 bg-gray-25" />

        <section className="px-5 pb-6 pt-4">
          <h3 className="mb-1 text-title-semibold-14 tabular-nums">
            {t("comments", { count: comments.length })}
          </h3>
          {comments.map(comment => (
            <div
              key={comment.id}
              className="flex items-start gap-2.5 border-t border-gray-50 py-3"
            >
              <Avatar name={comment.memberName} />
              <div className="flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="text-title-semibold-14">
                    {comment.memberName}
                  </span>
                  <span className="text-body-regular-12 text-gray-500">
                    {formatRelativeTime(comment.createdAt)}
                  </span>
                </div>
                <p className="mt-0.5 whitespace-pre-line text-body-regular-14">
                  {comment.content}
                </p>
              </div>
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
            <input
              name="content"
              value={formik.values.content}
              onChange={e =>
                changeFormikField(formik, "content", e.target.value)
              }
              maxLength={COMMUNITY_COMMENT_MAX_LENGTH}
              placeholder={t("commentPlaceholder")}
              aria-label={t("commentLabel")}
              className="h-11 min-w-0 flex-1 rounded-8 border border-gray-200 px-3.5 text-body-regular-15 outline-none focus:border-gray-950"
            />
            <button
              type="submit"
              aria-label={t("submit")}
              disabled={!canSubmit}
              className={cn(
                "grid size-11 place-items-center",
                canSubmit ? "text-gray-950" : "text-gray-300",
              )}
            >
              <Send size={22} strokeWidth={2} />
            </button>
          </form>
        ) : (
          <button
            type="button"
            onClick={() => requireLogin()}
            className="h-11 flex-1 rounded-8 border border-gray-200 px-3.5 text-left text-body-regular-14 text-gray-500"
          >
            {t("loginToComment")}
          </button>
        )}
      </BottomActionBar>
    </>
  );
};

export default CommunityPostPage;
