import { Tag, TagTone } from "@/components/ui/tag";

// 말머리는 커뮤니티별 데이터라 enum 이 아니다. 기본 말머리 이름에만 색을 주고 나머지는 회색.
const TONE_BY_CATEGORY_NAME: Record<string, TagTone> = {
  "대회 정보": "blue",
  잡담: "purple",
  후기: "ink",
};

export const CategoryTag = ({ name }: { name: string | null }) =>
  name ? <Tag tone={TONE_BY_CATEGORY_NAME[name] ?? "gray"}>{name}</Tag> : null;
