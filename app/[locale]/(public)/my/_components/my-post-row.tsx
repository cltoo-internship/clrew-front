import Link from "next/link";
import { useTranslations } from "next-intl";

import { Tag } from "@/components/ui/tag";
import { MyCommentedPost, MyCommunityPost } from "@/core/community/types";
import { formatMonthDayWithWeekday } from "@/util/date-util";
import { joinWithMiddleDot } from "@/util/value-util";

interface MyPostRowProps {
  post: MyCommunityPost | MyCommentedPost;
}

// 댓글 단 글은 내 댓글 위치로 바로 이동한다
export const MyPostRow = ({ post }: MyPostRowProps) => {
  const t = useTranslations("MyCommunity");
  const myComment = "myCommentId" in post ? post : null;
  const href = `/races/${post.raceId}/posts/${post.communityPostId}${
    myComment ? `#comment-${myComment.myCommentId}` : ""
  }`;

  return (
    <Link href={href} className="flex flex-col items-start gap-1.5 py-4">
      <Tag
        tone="muted"
        size="sm"
        className="block max-w-full truncate rounded-6 py-[3px]"
      >
        {joinWithMiddleDot(post.raceName, post.communityPostCategoryName)}
      </Tag>
      <p className="w-full truncate text-[15px] font-bold leading-normal text-black">
        {post.title}
      </p>
      <p className="line-clamp-2 text-[13px] leading-normal text-gray-700">
        {post.contentPreview}
      </p>
      {myComment && (
        <p className="w-full truncate rounded-8 bg-gray-25 px-3 py-2 text-body-regular-12 text-gray-700">
          {t("myComment", { content: myComment.myCommentContent })}
        </p>
      )}
      <p className="text-[11px] tabular-nums leading-normal text-gray-500">
        {joinWithMiddleDot(
          formatMonthDayWithWeekday(post.createdAt),
          t("commentCount", { count: post.commentCount }),
        )}
      </p>
    </Link>
  );
};
