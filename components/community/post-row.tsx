import { Eye, MessageCircle } from "lucide-react";
import Link from "next/link";

import { CategoryTag } from "@/components/community/category-tag";
import { CommunityPostSummary } from "@/core/community/types";
import { useRelativeTimeFormatter } from "@/hooks/use-relative-time-formatter";

interface PostRowProps {
  raceId: number;
  post: CommunityPostSummary;
}

export const PostRow = ({ raceId, post }: PostRowProps) => {
  const formatRelativeTime = useRelativeTimeFormatter();
  return (
    <Link
      href={`/races/${raceId}/posts/${post.id}`}
      className="flex flex-col gap-1.5 py-3 [&+&]:border-t [&+&]:border-gray-50"
    >
      <div className="flex items-center gap-1.5">
        <CategoryTag name={post.communityPostCategoryName} />
        <span className="text-body-regular-12 text-gray-700">
          {post.memberName}
        </span>
      </div>
      <p className="truncate text-body-medium-15">{post.title}</p>
      <div className="flex items-center gap-2 text-body-regular-12 tabular-nums text-gray-500">
        <span>{formatRelativeTime(post.createdAt)}</span>
        <span className="flex items-center gap-0.5">
          <Eye size={13} /> {post.viewCount}
        </span>
        <span className="ml-auto flex items-center gap-0.5 text-gray-700">
          <MessageCircle size={14} /> {post.commentCount}
        </span>
      </div>
    </Link>
  );
};
