import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { CommunityWriteFab } from "@/app/[locale]/(public)/races/[raceId]/_components/community-write-fab";

const { push } = vi.hoisted(() => ({ push: vi.fn() }));

vi.mock("next-intl", () => ({ useTranslations: () => (key: string) => key }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

afterEach(() => {
  cleanup();
  push.mockClear();
});

describe("CommunityWriteFab", () => {
  it("누르면 로그인 확인 후 이 대회 글쓰기로 간다", () => {
    // 로그인된 것처럼 바로 실행한다
    const requireLogin = vi.fn((action?: () => void) => action?.());
    render(<CommunityWriteFab raceId={7} requireLogin={requireLogin} />);

    fireEvent.click(screen.getByRole("button", { name: "write" }));

    expect(requireLogin).toHaveBeenCalledOnce();
    expect(push).toHaveBeenCalledWith("/races/7/posts/new");
  });

  it("비로그인이면 글쓰기로 가지 않는다", () => {
    // 비로그인이면 requireLogin 이 로그인 안내만 띄우고 action 을 실행하지 않는다
    const requireLogin = vi.fn();
    render(<CommunityWriteFab raceId={7} requireLogin={requireLogin} />);

    fireEvent.click(screen.getByRole("button", { name: "write" }));

    expect(requireLogin).toHaveBeenCalledOnce();
    expect(push).not.toHaveBeenCalled();
  });
});
