import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useCreateCommunityPost } from "@/hooks/agent-query/use-create-community-post";
import { ApiRequestError } from "@/util/error-utils";

const { createPost, replace, showActionToast } = vi.hoisted(() => ({
  createPost: vi.fn(),
  replace: vi.fn(),
  showActionToast: vi.fn(),
}));

vi.mock("next-intl", () => ({
  useTranslations: () => (key: string) => key,
}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace }) }));
vi.mock("@/lib/agent/wrapper/community/community-agent", () => ({
  CommunityAgent: { createPost },
}));
vi.mock("@/components/ui/action-toast", () => ({ showActionToast }));

const VALUES = {
  communityPostCategoryId: 1,
  title: "물품 보관 어디서 해요?",
  content: "광화문 근처에 보관소가 있나요?",
  images: [],
};

const FAILED_TOAST = { tone: "error", title: "createFailedToast" };

const submit = async () => {
  const view = renderHook(() =>
    useCreateCommunityPost({
      raceId: 7,
      communityId: 3,
      reviewCategoryId: 99,
      initialCategoryId: null,
    }),
  );
  await act(async () => {
    await view.result.current.setValues(VALUES);
  });
  // 값이 반영된 뒤의 formik 으로 제출해야 검증을 통과한다
  await act(async () => {
    await view.result.current.submitForm();
  });
  return view;
};

describe("useCreateCommunityPost", () => {
  beforeEach(() => {
    // 실패 원인은 콘솔에만 남긴다
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
    createPost.mockReset();
    replace.mockClear();
    showActionToast.mockClear();
  });

  it("등록 성공 시 상세로 이동하기 전에 등록 완료 토스트를 띄운다", async () => {
    createPost.mockResolvedValue({ data: { communityPostId: 11 } });

    await submit();

    expect(createPost).toHaveBeenCalledWith(3, VALUES);
    expect(showActionToast).toHaveBeenCalledWith({
      tone: "success",
      title: "createdToast",
      duration: 2000,
      dismissOnTap: true,
    });
    expect(replace).toHaveBeenCalledWith("/races/7/posts/11");
    expect(showActionToast.mock.invocationCallOrder[0]).toBeLessThan(
      replace.mock.invocationCallOrder[0],
    );
  });

  it("네트워크 실패 시 고정 문구 토스트를 띄우고 이동하지 않는다", async () => {
    createPost.mockRejectedValue(new TypeError("Failed to fetch"));

    const { result } = await submit();

    expect(showActionToast).toHaveBeenCalledWith(FAILED_TOAST);
    expect(replace).not.toHaveBeenCalled();
    // E3 에 머무르며 작성 내용을 유지한다
    expect(result.current.values).toEqual(VALUES);
  });

  it("서버가 거절해도 서버 문구 대신 고정 문구 토스트를 띄운다", async () => {
    createPost.mockRejectedValue(
      new ApiRequestError({
        message: "제목은 40자 이하여야 합니다",
        status: 400,
        statusText: "Bad Request",
        errorMessage: "제목은 40자 이하여야 합니다",
      }),
    );

    await submit();

    expect(showActionToast).toHaveBeenCalledOnce();
    expect(showActionToast).toHaveBeenCalledWith(FAILED_TOAST);
    expect(replace).not.toHaveBeenCalled();
  });

  it("응답에 error 가 담겨 와도 고정 문구 토스트를 띄우고 이동하지 않는다", async () => {
    createPost.mockResolvedValue({
      error: { errorCode: "E005", errorMessage: "잘못된 요청입니다" },
    });

    await submit();

    expect(showActionToast).toHaveBeenCalledWith(FAILED_TOAST);
    expect(replace).not.toHaveBeenCalled();
  });
});
