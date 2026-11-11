import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { RecoilRoot, useRecoilValue } from "recoil";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { RaceDetailActions } from "@/app/[locale]/(public)/races/[raceId]/_components/race-detail-actions";
import { RaceDetail } from "@/core/race/types";
import { loginSheetState } from "@/recoil/login-sheet";

const { profile, bookmark } = vi.hoisted(() => ({
  profile: { isLoggedIn: true },
  bookmark: { isRaceBookmarkedByMe: false, toggleMyRaceBookmark: vi.fn() },
}));

vi.mock("next-intl", () => ({
  useTranslations: () => (key: string, values?: Record<string, unknown>) =>
    values ? `${key}:${JSON.stringify(values)}` : key,
}));
vi.mock("@/hooks/agent-query/use-my-profile", () => ({
  useMyProfile: () => ({ isLoggedIn: profile.isLoggedIn }),
}));
vi.mock("@/hooks/agent-query/use-my-race-bookmark", () => ({
  useMyRaceBookmark: (race: RaceDetail) => ({
    isRaceBookmarkedByMe: bookmark.isRaceBookmarkedByMe,
    bookmarkedMemberCount: race.bookmarkedMemberCount,
    isTogglingBookmark: false,
    toggleMyRaceBookmark: bookmark.toggleMyRaceBookmark,
  }),
}));

const REGISTRATION_URL = "https://example.com/register";

const createRace = (overrides: Partial<RaceDetail> = {}): RaceDetail => ({
  id: 7,
  name: "서울마라톤",
  location: "광화문광장",
  startAt: "2026-11-15T08:00:00",
  registrationUrl: REGISTRATION_URL,
  bookmarkedMemberCount: 12,
  certifiedMemberCount: 0,
  communityId: 3,
  courses: [],
  registrationStatus: "OPEN",
  appliedByMe: false,
  bookmarkedByMe: false,
  ...overrides,
});

// 로그인 안내 시트는 루트 레이아웃에 있어서 여기서는 열림 상태만 확인한다
const LoginSheetOpenProbe = () =>
  useRecoilValue(loginSheetState).open ? <p>loginSheetOpen</p> : null;

const renderActions = (race: RaceDetail = createRace()) =>
  render(
    <RecoilRoot>
      <RaceDetailActions race={race} />
      <LoginSheetOpenProbe />
    </RecoilRoot>,
  );

describe("RaceDetailActions", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 10, 9, 12));
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    vi.restoreAllMocks();
    profile.isLoggedIn = true;
    bookmark.isRaceBookmarkedByMe = false;
    bookmark.toggleMyRaceBookmark.mockClear();
  });

  it("종료된 대회면 버튼 줄을 그리지 않는다", () => {
    vi.setSystemTime(new Date(2026, 10, 16, 12));
    renderActions();

    expect(screen.queryByRole("button")).toBeNull();
    // 관심 러너 줄은 종료 뒤에도 남는다
    expect(
      screen.queryByText('bookmarkedMemberCount:{"count":12}'),
    ).not.toBeNull();
  });

  it("관심 등록 시 북마크 버튼 테두리가 검정이다", () => {
    bookmark.isRaceBookmarkedByMe = true;
    renderActions();

    const button = screen.getByRole("button", { name: "bookmarked" });
    expect(button.getAttribute("aria-pressed")).toBe("true");
    expect(button.classList.contains("border-gray-950")).toBe(true);
    expect(button.classList.contains("border-gray-200")).toBe(false);
  });

  it("관심 등록 전에는 북마크 버튼 테두리가 회색이다", () => {
    renderActions();

    const button = screen.getByRole("button", { name: "bookmark" });
    expect(button.getAttribute("aria-pressed")).toBe("false");
    expect(button.classList.contains("border-gray-200")).toBe(true);
  });

  it("비로그인이면 참가 신청을 눌러도 외부 링크를 열지 않고 로그인 안내를 연다", () => {
    profile.isLoggedIn = false;
    const open = vi.spyOn(window, "open").mockImplementation(() => null);
    renderActions();

    fireEvent.click(screen.getByRole("button", { name: "register" }));

    expect(open).not.toHaveBeenCalled();
    expect(screen.queryByText("loginSheetOpen")).not.toBeNull();
  });

  it("비로그인이면 관심 버튼을 눌러도 등록하지 않고 로그인 안내를 연다", () => {
    profile.isLoggedIn = false;
    renderActions();

    fireEvent.click(screen.getByRole("button", { name: "bookmark" }));

    expect(bookmark.toggleMyRaceBookmark).not.toHaveBeenCalled();
    expect(screen.queryByText("loginSheetOpen")).not.toBeNull();
  });

  it("로그인이면 참가 신청을 누를 때 접수 페이지를 새 창으로 연다", () => {
    const open = vi.spyOn(window, "open").mockImplementation(() => null);
    renderActions();

    fireEvent.click(screen.getByRole("button", { name: "register" }));

    expect(open).toHaveBeenCalledWith(
      REGISTRATION_URL,
      "_blank",
      "noopener,noreferrer",
    );
    expect(screen.queryByText("loginSheetOpen")).toBeNull();
  });
});
