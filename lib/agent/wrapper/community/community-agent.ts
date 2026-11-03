import {
  CommunityCommentRequest,
  CommunityPostRequest,
  CommunityPostSearchParams,
} from "@/core/community/types";
import { typeSafeGet, typeSafePost } from "@/lib/agent/type-safe-agent";

export const CommunityAgent = {
  getPostCategories: (communityId: number) =>
    typeSafeGet("/api/v1/public/communities/{communityId}/post-categories", {
      communityId,
    }),

  searchPosts: (communityId: number, params: CommunityPostSearchParams) =>
    typeSafeGet("/api/v1/public/communities/{communityId}/posts", {
      communityId,
      ...params,
    }),

  getPostDetail: (communityId: number, postId: number) =>
    typeSafeGet(
      "/api/v1/public/communities/{communityId}/posts/{communityPostId}",
      { communityId, communityPostId: postId },
    ),

  // 글은 JSON 파트(request), 후기 사진은 images 파트로 보낸다
  createPost: (
    communityId: number,
    { images, ...request }: CommunityPostRequest,
  ) => {
    const formData = new FormData();
    formData.append(
      "request",
      new Blob([JSON.stringify(request)], { type: "application/json" }),
    );
    images.forEach(image => formData.append("images", image));
    return typeSafePost(
      "/api/v1/client/communities/{communityId}/posts",
      formData,
      { communityId },
    );
  },

  getComments: (communityId: number, postId: number) =>
    typeSafeGet(
      "/api/v1/public/communities/{communityId}/posts/{communityPostId}/comments",
      { communityId, communityPostId: postId },
    ),

  createComment: (
    communityId: number,
    postId: number,
    body: CommunityCommentRequest,
  ) =>
    typeSafePost(
      "/api/v1/client/communities/{communityId}/posts/{communityPostId}/comments",
      body,
      { communityId, communityPostId: postId },
    ),
};
