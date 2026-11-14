import { Tag } from "@/components/ui/tag";

const REVIEW_CATEGORY_NAME = "후기";

interface CategoryTagProps {
  name: string | null;
  // 게시글 상세(E2 · E5-1-2)는 말머리와 관계없이 라임이다
  highlighted?: boolean;
}

// 말머리는 커뮤니티별 데이터라 enum 이 아니다. 목록(E1 · E6)에서는 후기만 라임, 나머지는 회색
export const CategoryTag = ({
  name,
  highlighted = false,
}: CategoryTagProps) => {
  if (!name) return null;

  const isLime = highlighted || name === REVIEW_CATEGORY_NAME;
  return (
    <Tag
      size="sm"
      tone={isLime ? "lime" : "gray"}
      className={isLime ? undefined : "text-gray-600"}
    >
      {name}
    </Tag>
  );
};
