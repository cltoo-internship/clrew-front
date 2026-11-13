import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useDeleteCommunityContent } from "@/hooks/agent-query/use-delete-community-content";

const {
  deletePost,
  deleteComment,
  deletePostAsAdmin,
  deleteCommentAsAdmin,
  replace,
  toast,
  handleApiErrorToast,
} = vi.hoisted(() => ({
  deletePost: vi.fn(),
  deleteComment: vi.fn(),
  deletePostAsAdmin: vi.fn(),
  deleteCommentAsAdmin: vi.fn(),
  replace: vi.fn(),
  toast: vi.fn(),
  handleApiErrorToast: vi.fn(),
}));

vi.mock("next-intl", () => ({
  useTranslations: () => (key: string) => key,
}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace }) }));
vi.mock("sonner", () => ({ toast }));
vi.mock("@/util/error-utils", () => ({ handleApiErrorToast }));
vi.mock("@/lib/agent/wrapper/community/community-agent", () => ({
  CommunityAgent: {
    deletePost,
    deleteComment,
    deletePostAsAdmin,
    deleteCommentAsAdmin,
  },
}));

const renderDelete = (communityId: number | undefined) => {
  const onCommentDeleted = vi.fn();
  const view = renderHook(() =>
    useDeleteCommunityContent({
      raceId: 7,
      communityId,
      postId: 11,
      onCommentDeleted,
    }),
  );
  return { ...view, onCommentDeleted };
};

describe("useDeleteCommunityContent", () => {
  beforeEach(() => {
    [
      deletePost,
      deleteComment,
      deletePostAsAdmin,
      deleteCommentAsAdmin,
    ].forEach(fn => fn.mockResolvedValue({ statusFlag: true }));
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("글을 지우면 이벤트 상세로 나간다", async () => {
    const { result } = renderDelete(3);

    await act(() => result.current.deletePost(false));

    expect(deletePost).toHaveBeenCalledWith(3, 11);
    expect(toast).toHaveBeenCalledWith("postDeleted");
    expect(replace).toHaveBeenCalledWith("/races/7");
  });

  it("관리자는 관리자 API 로 글을 지운다", async () => {
    const { result } = renderDelete(3);

    await act(() => result.current.deletePost(true));

    expect(deletePostAsAdmin).toHaveBeenCalledWith(3, 11);
    expect(deletePost).not.toHaveBeenCalled();
  });

  it("댓글을 지우면 목록을 다시 부른다", async () => {
    const { result, onCommentDeleted } = renderDelete(3);

    await act(() => result.current.deleteComment(5, false));

    expect(deleteComment).toHaveBeenCalledWith(3, 11, 5);
    expect(toast).toHaveBeenCalledWith("commentDeleted");
    expect(onCommentDeleted).toHaveBeenCalledOnce();
    expect(replace).not.toHaveBeenCalled();
  });

  it("관리자는 관리자 API 로 댓글을 지운다", async () => {
    const { result } = renderDelete(3);

    await act(() => result.current.deleteComment(5, true));

    expect(deleteCommentAsAdmin).toHaveBeenCalledWith(3, 11, 5);
    expect(deleteComment).not.toHaveBeenCalled();
  });

  it("실패하면 고정 문구로 알리고 머문다", async () => {
    const error = new Error("boom");
    deleteComment.mockRejectedValue(error);
    const { result, onCommentDeleted } = renderDelete(3);

    await act(() => result.current.deleteComment(5, false));

    expect(handleApiErrorToast).toHaveBeenCalledWith(error, {
      404: "alreadyDeleted",
    });
    expect(onCommentDeleted).not.toHaveBeenCalled();
    expect(result.current.isDeleting).toBe(false);
  });

  it("커뮤니티를 모르면 부르지 않는다", async () => {
    const { result } = renderDelete(undefined);

    await act(() => result.current.deletePost(false));

    expect(deletePost).not.toHaveBeenCalled();
  });
});
