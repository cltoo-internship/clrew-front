import { ServerPagination } from "@/core/types";
import { components } from "@/public/generated/types/api";

export type CommunityPostCategory =
  components["schemas"]["CommunityPostCategoryResponse"];

export type CommunityPostSummary =
  components["schemas"]["CommunityPostSummaryResponse"];

// imageUrls 는 후기 참여 인증 사진
export type CommunityPostDetail =
  components["schemas"]["CommunityPostDetailResponse"];

export type CommunityComment = components["schemas"]["CommunityCommentResponse"];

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
