import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { Certification } from "@/core/challenge/types";
import { useCertifications } from "@/hooks/agent-query/use-certifications";

const {
  addReaction,
  getCertifications,
  handleApiErrorToast,
  profile,
  removeReaction,
} = vi.hoisted(() => {
  const profile: {
    sessionKey: string | null;
    myProfile: { name: string } | null;
  } = { sessionKey: null, myProfile: null };

  return {
    addReaction: vi.fn(),
    getCertifications: vi.fn(),
    handleApiErrorToast: vi.fn(),
    profile,
    removeReaction: vi.fn(),
  };
});

vi.mock("@/lib/agent/wrapper/challenge/challenge-agent", () => ({
  ChallengeAgent: { addReaction, getCertifications, removeReaction },
}));
vi.mock("@/hooks/agent-query/use-my-profile", () => ({
  useMyProfile: () => profile,
}));
vi.mock("@/util/error-utils", () => ({ handleApiErrorToast }));

const certification = (
  id: number,
  overrides: Partial<Certification> = {},
): Certification => ({
  id,
  raceId: 7,
  raceName: "서울마라톤",
  memberId: 2,
  memberName: "도윤",
  card: { template: "BASIC", colorIndex: 0, stickers: [] },
  runDate: "2026-10-27",
  distanceKm: 5.2,
  durationSeconds: 1788,
  reactions: [],
  reactorCount: 0,
  mine: false,
  createdAt: "2026-10-27T09:00:00",
  ...overrides,
});

const page = (content: Certification[], last: boolean, totalElements = 40) => ({
  data: { content, last, totalElements },
  statusFlag: true,
});

const renderLoaded = async (firstPage = page([certification(1)], false)) => {
  getCertifications.mockResolvedValueOnce(firstPage);
  const hook = renderHook(() => useCertifications(7));
  await waitFor(() => expect(hook.result.current.isLoading).toBe(false));
  return hook;
};

const ids = (certifications: Certification[]) => certifications.map(c => c.id);

describe("useCertifications", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    profile.sessionKey = "member-1";
    profile.myProfile = { name: "수진" };
  });

  it("로그인 확인 전에는 부르지 않고 로딩을 유지한다", () => {
    profile.sessionKey = null;

    const { result } = renderHook(() => useCertifications(7));

    expect(getCertifications).not.toHaveBeenCalled();
    expect(result.current.isLoading).toBe(true);
  });

  it("첫 페이지를 20개 단위로 받는다", async () => {
    const { result } = await renderLoaded(
      page([certification(1), certification(2)], false, 40),
    );

    expect(getCertifications).toHaveBeenCalledWith(7, { page: 0, size: 20 });
    expect(ids(result.current.certifications)).toEqual([1, 2]);
    expect(result.current.totalCount).toBe(40);
    expect(result.current.hasMore).toBe(true);
  });

  it("loadMore 는 다음 페이지를 뒤에 붙인다", async () => {
    const { result } = await renderLoaded();
    getCertifications.mockResolvedValueOnce(page([certification(2)], true));

    await act(async () => {
      await result.current.loadMore();
    });

    expect(getCertifications).toHaveBeenLastCalledWith(7, {
      page: 1,
      size: 20,
    });
    expect(ids(result.current.certifications)).toEqual([1, 2]);
    expect(result.current.hasMore).toBe(false);
  });

  it("겹친 id 는 한 번만 넣는다", async () => {
    const { result } = await renderLoaded();
    getCertifications.mockResolvedValueOnce(
      page([certification(1), certification(2)], true),
    );

    await act(async () => {
      await result.current.loadMore();
    });

    expect(ids(result.current.certifications)).toEqual([1, 2]);
  });

  it("마지막 페이지면 loadMore 가 부르지 않는다", async () => {
    const { result } = await renderLoaded(page([certification(1)], true));

    await act(async () => {
      await result.current.loadMore();
    });

    expect(getCertifications).toHaveBeenCalledTimes(1);
  });

  it("받는 중에 다시 불러도 한 번만 보낸다", async () => {
    const { result } = await renderLoaded();
    getCertifications.mockResolvedValueOnce(page([certification(2)], true));

    await act(async () => {
      await Promise.all([result.current.loadMore(), result.current.loadMore()]);
    });

    expect(getCertifications).toHaveBeenCalledTimes(2);
  });

  it("다음 페이지가 실패하면 목록을 유지하고 다시 시도할 수 있다", async () => {
    const { result } = await renderLoaded();
    const error = new Error("network");
    getCertifications.mockRejectedValueOnce(error);

    await act(async () => {
      await result.current.loadMore();
    });

    expect(handleApiErrorToast).toHaveBeenCalledWith(error);
    expect(ids(result.current.certifications)).toEqual([1]);
    expect(result.current.hasMore).toBe(true);

    getCertifications.mockResolvedValueOnce(page([certification(2)], true));
    await act(async () => {
      await result.current.loadMore();
    });

    expect(getCertifications).toHaveBeenLastCalledWith(7, {
      page: 1,
      size: 20,
    });
    expect(ids(result.current.certifications)).toEqual([1, 2]);
  });

  it("회원이 바뀌면 첫 페이지로 새로 받고 앞선 응답은 버린다", async () => {
    const { result, rerender } = await renderLoaded();
    let resolveOld: (value: unknown) => void = () => undefined;
    getCertifications.mockReturnValueOnce(
      new Promise(resolve => {
        resolveOld = resolve;
      }),
    );
    let pending: Promise<void> | undefined;
    act(() => {
      pending = result.current.loadMore();
    });

    getCertifications.mockResolvedValueOnce(page([certification(9)], true));
    profile.sessionKey = "member-2";
    rerender();
    await waitFor(() =>
      expect(ids(result.current.certifications)).toEqual([9]),
    );

    await act(async () => {
      resolveOld(page([certification(2)], false));
      await pending;
    });

    expect(ids(result.current.certifications)).toEqual([9]);
    expect(result.current.hasMore).toBe(false);
  });

  it("응원에 성공하면 내 이름으로 반영한다", async () => {
    const { result } = await renderLoaded();
    addReaction.mockResolvedValueOnce({ statusFlag: true });

    await act(async () => {
      await result.current.toggleReaction(1, "FIRE");
    });

    expect(addReaction).toHaveBeenCalledWith(1, "FIRE");
    expect(result.current.certifications[0].reactorCount).toBe(1);
    expect(result.current.certifications[0].firstReactorName).toBe("수진");
  });

  it("이미 응원한 이모지는 취소를 보낸다", async () => {
    const { result } = await renderLoaded(
      page(
        [
          certification(1, {
            reactions: [{ emoji: "FIRE", count: 1, reactedByMe: true }],
            reactorCount: 1,
            firstReactorName: "수진",
          }),
        ],
        true,
      ),
    );
    removeReaction.mockResolvedValueOnce({ statusFlag: true });

    await act(async () => {
      await result.current.toggleReaction(1, "FIRE");
    });

    expect(removeReaction).toHaveBeenCalledWith(1, "FIRE");
    expect(addReaction).not.toHaveBeenCalled();
    expect(result.current.certifications[0].reactions).toEqual([]);
  });

  it("같은 이모지 요청 중에는 다시 보내지 않지만 다른 이모지는 보낸다", async () => {
    const { result } = await renderLoaded();
    addReaction.mockResolvedValue({ statusFlag: true });

    await act(async () => {
      await Promise.all([
        result.current.toggleReaction(1, "FIRE"),
        result.current.toggleReaction(1, "FIRE"),
        result.current.toggleReaction(1, "CLAP"),
      ]);
    });

    expect(addReaction).toHaveBeenCalledTimes(2);
    expect(addReaction).toHaveBeenCalledWith(1, "FIRE");
    expect(addReaction).toHaveBeenCalledWith(1, "CLAP");
    expect(result.current.certifications[0].reactions).toEqual([
      { emoji: "FIRE", count: 1, reactedByMe: true },
      { emoji: "CLAP", count: 1, reactedByMe: true },
    ]);
    expect(result.current.certifications[0].reactorCount).toBe(1);
  });

  it("응답을 기다리지 않고 누르는 즉시 반영한다", async () => {
    const { result } = await renderLoaded();
    let resolveAdd: (value: { statusFlag: boolean }) => void = () => {};
    addReaction.mockReturnValueOnce(
      new Promise(resolve => {
        resolveAdd = resolve;
      }),
    );

    let pending: Promise<void> = Promise.resolve();
    act(() => {
      pending = result.current.toggleReaction(1, "FIRE");
    });

    expect(result.current.certifications[0].reactions).toEqual([
      { emoji: "FIRE", count: 1, reactedByMe: true },
    ]);
    expect(result.current.certifications[0].reactorCount).toBe(1);

    await act(async () => {
      resolveAdd({ statusFlag: true });
      await pending;
    });

    expect(result.current.certifications[0].reactorCount).toBe(1);
  });

  it("서버가 거절하면 되돌리고 에러를 알린다", async () => {
    const { result } = await renderLoaded();
    const error = { errorCode: "E001", errorMessage: "없는 인증" };
    addReaction.mockResolvedValueOnce({ statusFlag: false, error });

    await act(async () => {
      await result.current.toggleReaction(1, "FIRE");
    });

    expect(handleApiErrorToast).toHaveBeenCalledWith(error);
    expect(result.current.certifications[0].reactions).toEqual([]);
    expect(result.current.certifications[0].reactorCount).toBe(0);
  });

  it("한 이모지가 실패해 되돌려도 같은 카드에 먼저 반영된 다른 이모지는 남긴다", async () => {
    const { result } = await renderLoaded();
    addReaction
      .mockResolvedValueOnce({ statusFlag: true })
      .mockRejectedValueOnce(new Error("network"));

    await act(async () => {
      await Promise.all([
        result.current.toggleReaction(1, "CLAP"),
        result.current.toggleReaction(1, "FIRE"),
      ]);
    });

    expect(result.current.certifications[0].reactions).toEqual([
      { emoji: "CLAP", count: 1, reactedByMe: true },
    ]);
    expect(result.current.certifications[0].reactorCount).toBe(1);
  });

  it("실패하면 되돌리고 토스트로 알린 뒤 다시 누를 수 있다", async () => {
    const { result } = await renderLoaded();
    const error = new Error("network");
    addReaction.mockRejectedValueOnce(error);

    await act(async () => {
      await result.current.toggleReaction(1, "FIRE");
    });

    expect(handleApiErrorToast).toHaveBeenCalledWith(error);
    expect(result.current.certifications[0].reactions).toEqual([]);
    expect(result.current.certifications[0].reactorCount).toBe(0);

    addReaction.mockResolvedValueOnce({ statusFlag: true });
    await act(async () => {
      await result.current.toggleReaction(1, "FIRE");
    });
    expect(result.current.certifications[0].reactorCount).toBe(1);
  });
});
