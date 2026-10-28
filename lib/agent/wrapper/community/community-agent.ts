import {
  CommunityCommentRequest,
  CommunityPostRequest,
  CommunityPostSearchParams,
} from "@/core/community/types";
import { mockApi } from "@/lib/mock/mock-api";
import { CommunityMock } from "@/lib/mock/mock-community";

/*
 * 커뮤니티(정보 나눠요) API. clrew-api CommunityPublic/ClientController 와 같은 path 다.
 * 백엔드를 띄워 bun gen 하면 mockApi 를 typeSafeGet/Post 로 바꾼다.
 */
export const CommunityAgent = {
  getPostCategories: (communityId: number) =>
    mockApi(
      "get",
      "/api/v1/public/communities/{communityId}/post-categories",
      () => CommunityMock.getPostCategories(communityId),
    ),

  getPosts: (communityId: number, params: CommunityPostSearchParams) =>
    mockApi("get", "/api/v1/public/communities/{communityId}/posts", () =>
      CommunityMock.getPosts(communityId, params),
    ),

  getPost: (communityId: number, postId: number) =>
    mockApi(
      "get",
      "/api/v1/public/communities/{communityId}/posts/{communityPostId}",
      () => CommunityMock.getPost(communityId, postId),
    ),

  createPost: (communityId: number, body: CommunityPostRequest) =>
    mockApi("post", "/api/v1/client/communities/{communityId}/posts", () =>
      CommunityMock.createPost(communityId, body),
    ),

  getComments: (communityId: number, postId: number) =>
    mockApi(
      "get",
      "/api/v1/public/communities/{communityId}/posts/{communityPostId}/comments",
      () => CommunityMock.getComments(communityId, postId),
    ),

  createComment: (
    communityId: number,
    postId: number,
    body: CommunityCommentRequest,
  ) =>
    mockApi(
      "post",
      "/api/v1/client/communities/{communityId}/posts/{communityPostId}/comments",
      () => CommunityMock.createComment(communityId, postId, body),
    ),
};
