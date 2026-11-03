import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  isIntroSeen,
  useMarkIntroSeen,
  useRedirectToIntroOnFirstVisit,
} from "@/hooks/use-intro-seen";

const replace = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace }),
}));

// 테스트 런타임의 localStorage 구현이 환경마다 달라서 Map 기반 저장소로 고정한다
const createMemoryStorage = () => {
  const store = new Map<string, string>();
  return {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => store.set(key, value),
  };
};

describe("use-intro-seen", () => {
  beforeEach(() => {
    vi.stubGlobal("localStorage", createMemoryStorage());
    replace.mockClear();
  });

  it("소개를 본 적 없으면 /intro 로 보낸다", () => {
    renderHook(() => useRedirectToIntroOnFirstVisit());
    expect(replace).toHaveBeenCalledWith("/intro");
  });

  it("소개를 봤다고 표시하면 다시 보내지 않는다", () => {
    const { result } = renderHook(() => useMarkIntroSeen());
    result.current();
    expect(isIntroSeen()).toBe(true);

    renderHook(() => useRedirectToIntroOnFirstVisit());
    expect(replace).not.toHaveBeenCalled();
  });
});
