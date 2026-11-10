import { ServerPagination } from "@/core/types";
import { components } from "@/public/generated/types/api";

export type CommunityPostCategory =
  components["schemas"]["CommunityPostCategoryResponse"];

export type CommunityPostSummary =
  components["schemas"]["CommunityPostSummaryResponse"];

// imageUrls 는 후기 참여 인증 사진
export type CommunityPostDetail =
  components["schemas"]["CommunityPostDetailResponse"];

export type CommunityComment =
  components["schemas"]["CommunityCommentResponse"];

// 커뮤니티 탭 정보 나눠요(E5-1). 끝나지 않은 관심 대회마다 최신 글 3개가 온다
export type BookmarkedRaceCommunityPosts =
  components["schemas"]["BookmarkedRaceCommunityPostsResponse"];

// keyword 는 제목 · 말머리 이름 부분 일치
export interface CommunityPostSearchParams extends Partial<ServerPagination> {
  communityPostCategoryId?: number;
  keyword?: string;
}

// multipart 로 보낸다. 후기 말머리면 대회 참여 인증 사진이 1~3장 필요하다
export type CommunityPostRequest =
  components["schemas"]["CommunityPostRequest"] & { images: File[] };

export type CommunityCommentRequest =
  components["schemas"]["CommunityCommentRequest"];

export type CreateCommunityPostResponse =
  components["schemas"]["CreateCommunityPostResponse"];

export type CreateCommunityCommentResponse =
  components["schemas"]["CreateCommunityCommentResponse"];

export type MyCommunityActivity =
  components["schemas"]["MyCommunityActivityResponse"];

export type MyCommunityPost = components["schemas"]["MyCommunityPostResponse"];

// 내가 댓글 단 게시물 (게시물당 한 줄, 내 최신 댓글 기준 최신 순)
export type MyCommentedPost = components["schemas"]["MyCommentedPostResponse"];

export type MyCommunityActivitySearchParams = Partial<ServerPagination>;

export const MyCommunityActivityTabs = ["posts", "comments"] as const;

export type MyCommunityActivityTab = (typeof MyCommunityActivityTabs)[number];

export const COMMUNITY_POST_TITLE_MAX_LENGTH = 40;
export const REVIEW_POST_IMAGE_MIN_COUNT = 1;
export const REVIEW_POST_IMAGE_MAX_COUNT = 3;
export const COMMUNITY_POST_CONTENT_MAX_LENGTH = 5000;
export const COMMUNITY_COMMENT_MAX_LENGTH = 1000;

export interface CommunityPostFormValues {
  communityPostCategoryId: number | null;
  title: string;
  content: string;
  images: File[];
}
