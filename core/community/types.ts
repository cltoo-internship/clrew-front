import { ServerPagination } from "@/core/types";

/*
 * clrew-api module/community/dto 와 1:1. 백엔드를 띄워 bun gen 하면 components["schemas"][...] 별칭으로 바꾼다.
 * 백엔드에 아직 없는 필드: CommunityPostCategory.afterRaceOnly, CommunityPostSearchParams.keyword
 */
export interface CommunityPostCategory {
  id: number;
  name: string;
  afterRaceOnly: boolean;
}

export interface CommunityPostSummary {
  id: number;
  communityPostCategoryId: number | null;
  communityPostCategoryName: string | null;
  title: string;
  memberId: number;
  memberName: string | null;
  viewCount: number;
  commentCount: number;
  createdAt: string;
}

// imageUrls 는 후기 참여 인증 사진 (백엔드에 아직 없음)
export interface CommunityPostDetail extends CommunityPostSummary {
  communityId: number;
  content: string;
  imageUrls: string[];
  updatedAt: string | null;
}

export interface CommunityComment {
  id: number;
  memberId: number;
  memberName: string | null;
  content: string;
  createdAt: string;
}

export interface CommunityPostSearchParams extends Partial<ServerPagination> {
  communityPostCategoryId?: number;
  keyword?: string;
}

// multipart 로 보낸다. 후기 말머리면 대회 참여 인증 사진이 1~3장 필요하다
export interface CommunityPostRequest {
  communityPostCategoryId: number | null;
  title: string;
  content: string;
  images: File[];
}

export interface CommunityCommentRequest {
  content: string;
}

export interface CreateCommunityPostResponse {
  communityPostId: number;
}

export interface CreateCommunityCommentResponse {
  communityCommentId: number;
}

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
