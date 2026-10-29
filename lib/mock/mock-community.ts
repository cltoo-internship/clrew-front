import {
  CommunityComment,
  CommunityCommentRequest,
  CommunityPostCategory,
  CommunityPostDetail,
  CommunityPostRequest,
  CommunityPostSearchParams,
  CommunityPostSummary,
  CreateCommunityCommentResponse,
  CreateCommunityPostResponse,
  REVIEW_POST_IMAGE_MAX_COUNT,
  REVIEW_POST_IMAGE_MIN_COUNT,
} from "@/core/community/types";
import { isReviewOpen } from "@/core/race/utils";
import { PageResponse } from "@/core/types";
import {
  mockBadRequest,
  mockNotFound,
  requireLoggedInMemberId,
  toPage,
} from "@/lib/mock/mock-api";
import {
  comments,
  nextId,
  postCategories,
  posts,
  races,
} from "@/lib/mock/mock-db";
import { findMemberName } from "@/lib/mock/mock-member";

const findPost = (communityId: number, postId: number) => {
  const post = posts.find(
    p => p.id === postId && p.communityId === communityId,
  );
  if (!post) throw mockNotFound("게시글을 찾을 수 없습니다.");
  return post;
};

const toSummary = (post: (typeof posts)[number]): CommunityPostSummary => ({
  id: post.id,
  communityPostCategoryId: post.communityPostCategoryId,
  communityPostCategoryName:
    postCategories.find(c => c.id === post.communityPostCategoryId)?.name ??
    null,
  title: post.title,
  memberId: post.memberId,
  memberName: findMemberName(post.memberId),
  viewCount: post.viewCount,
  commentCount: comments.filter(c => c.postId === post.id).length,
  createdAt: post.createdAt,
});

// 후기처럼 대회 당일 00시부터 쓸 수 있는 말머리를 막고, 후기는 참여 인증 사진 1~3장을 받는다
const validateCategory = (
  communityId: number,
  { communityPostCategoryId: categoryId, images }: CommunityPostRequest,
) => {
  if (categoryId === null) return;
  const category = postCategories.find(
    c => c.id === categoryId && c.communityId === communityId,
  );
  if (!category) throw mockBadRequest("말머리가 올바르지 않습니다.");
  const race = races.find(r => r.communityId === communityId);
  if (!category.afterRaceOnly) return;
  if (race && !isReviewOpen(race.startAt)) {
    throw mockBadRequest("후기는 대회 당일 00시부터 쓸 수 있어요.");
  }
  if (
    images.length < REVIEW_POST_IMAGE_MIN_COUNT ||
    images.length > REVIEW_POST_IMAGE_MAX_COUNT
  ) {
    throw mockBadRequest("대회 참여 인증 사진을 1~3장 올려 주세요.");
  }
};

export const CommunityMock = {
  getPostCategories: (communityId: number): CommunityPostCategory[] =>
    postCategories
      .filter(c => c.communityId === communityId)
      .map(({ id, name, afterRaceOnly }) => ({ id, name, afterRaceOnly })),

  getPosts: (
    communityId: number,
    { communityPostCategoryId, keyword, page, size }: CommunityPostSearchParams,
  ): PageResponse<CommunityPostSummary> => {
    const query = keyword?.trim();
    const matched = posts
      .filter(p => p.communityId === communityId)
      .filter(
        p =>
          !communityPostCategoryId ||
          p.communityPostCategoryId === communityPostCategoryId,
      )
      .filter(
        p =>
          !query ||
          p.title.includes(query) ||
          !!toSummary(p).communityPostCategoryName?.includes(query),
      )
      .sort((a, b) => b.id - a.id);
    return toPage(matched.map(toSummary), page, size);
  },

  getPost: (communityId: number, postId: number): CommunityPostDetail => {
    const post = findPost(communityId, postId);
    post.viewCount += 1;
    return {
      ...toSummary(post),
      communityId: post.communityId,
      content: post.content,
      imageUrls: post.imageUrls,
      updatedAt: post.updatedAt,
    };
  },

  createPost: (
    communityId: number,
    request: CommunityPostRequest,
  ): CreateCommunityPostResponse => {
    const memberId = requireLoggedInMemberId();
    validateCategory(communityId, request);
    const id = nextId(posts);
    posts.push({
      id,
      communityId,
      communityPostCategoryId: request.communityPostCategoryId,
      memberId,
      title: request.title.trim(),
      content: request.content.trim(),
      viewCount: 0,
      imageUrls: request.images.map(image => URL.createObjectURL(image)),
      createdAt: new Date().toISOString(),
      updatedAt: null,
    });
    return { communityPostId: id };
  },

  getComments: (communityId: number, postId: number): CommunityComment[] => {
    findPost(communityId, postId);
    return comments
      .filter(c => c.postId === postId)
      .sort((a, b) => a.id - b.id)
      .map(c => ({
        id: c.id,
        memberId: c.memberId,
        memberName: findMemberName(c.memberId),
        content: c.content,
        createdAt: c.createdAt,
      }));
  },

  createComment: (
    communityId: number,
    postId: number,
    request: CommunityCommentRequest,
  ): CreateCommunityCommentResponse => {
    const memberId = requireLoggedInMemberId();
    findPost(communityId, postId);
    const id = nextId(comments);
    comments.push({
      id,
      postId,
      memberId,
      content: request.content.trim(),
      createdAt: new Date().toISOString(),
    });
    return { communityCommentId: id };
  },
};
