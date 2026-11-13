import {
  CommunityCommentRequest,
  CommunityFeedSearchParams,
  CommunityPostRequest,
  CommunityPostSearchParams,
  MyCommunityActivitySearchParams,
} from "@/core/community/types";
import {
  typeSafeDelete,
  typeSafeGet,
  typeSafePost,
} from "@/lib/agent/type-safe-agent";

export const CommunityAgent = {
  getMyActivity: () =>
    typeSafeGet("/api/v1/client/members/me/community-activity"),

  getBookmarkedRaceCommunityPosts: () =>
    typeSafeGet("/api/v1/client/members/me/race-bookmarks/community-posts"),

  getMyPosts: (params: MyCommunityActivitySearchParams) =>
    typeSafeGet("/api/v1/client/members/me/community-posts", params),

  getMyCommentedPosts: (params: MyCommunityActivitySearchParams) =>
    typeSafeGet("/api/v1/client/members/me/community-comments", params),

  getFeed: (params: CommunityFeedSearchParams) =>
    typeSafeGet("/api/v1/public/community-posts", params),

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

  deletePost: (communityId: number, postId: number) =>
    typeSafeDelete(
      "/api/v1/client/communities/{communityId}/posts/{communityPostId}",
      { communityId, communityPostId: postId },
    ),

  deleteComment: (communityId: number, postId: number, commentId: number) =>
    typeSafeDelete(
      "/api/v1/client/communities/{communityId}/posts/{communityPostId}/comments/{communityCommentId}",
      { communityId, communityPostId: postId, communityCommentId: commentId },
    ),

  deletePostAsAdmin: (communityId: number, postId: number) =>
    typeSafeDelete(
      "/api/v1/admin/communities/{communityId}/posts/{communityPostId}",
      { communityId, communityPostId: postId },
    ),

  deleteCommentAsAdmin: (
    communityId: number,
    postId: number,
    commentId: number,
  ) =>
    typeSafeDelete(
      "/api/v1/admin/communities/{communityId}/posts/{communityPostId}/comments/{communityCommentId}",
      { communityId, communityPostId: postId, communityCommentId: commentId },
    ),
};
