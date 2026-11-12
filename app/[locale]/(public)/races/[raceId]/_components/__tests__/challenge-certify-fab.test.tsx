import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ChallengeCertifyFab } from "@/app/[locale]/(public)/races/[raceId]/_components/challenge-certify-fab";
import { ChallengeSummary, ChallengeWeek } from "@/core/challenge/types";

const { push } = vi.hoisted(() => ({ push: vi.fn() }));

vi.mock("next-intl", () => ({ useTranslations: () => (key: string) => key }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

const createWeek = (overrides: Partial<ChallengeWeek> = {}): ChallengeWeek => ({
  weekNumber: 6,
  missionTitle: "대회 당일 장비로 달려보기",
  missionDescription: "대회 날 신을 신발과 옷으로 달려봐요",
  startDate: "2026-10-26",
  endDate: "2026-11-01",
  requiredCount: 3,
  todayCertifiedCount: 47,
  todayCertifiedMembers: [],
  weekAchievedCount: 50,
  goalCount: 55,
  myCertificationCount: 1,
  certifiedTodayByMe: false,
  weekAchievedByMe: false,
  certifiableToday: true,
  ...overrides,
});

const createChallenge = (
  overrides: Partial<ChallengeSummary> = {},
): ChallengeSummary => ({
  raceId: 7,
  startDate: "2026-09-21",
  endDate: "2026-11-15",
  certificationClosedAt: "2026-11-15T23:59:00",
  finalCertifiedCount: 110,
  currentWeek: createWeek(),
  ...overrides,
});

// requireLogin 은 로그인된 것처럼 바로 실행한다. 비로그인 안내는 requireLogin 이 맡는다
const renderFab = (challenge: ChallengeSummary) => {
  const requireLogin = vi.fn((action?: () => void) => action?.());
  const view = render(
    <ChallengeCertifyFab challenge={challenge} requireLogin={requireLogin} />,
  );
  return { ...view, requireLogin };
};

describe("ChallengeCertifyFab", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 9, 27, 12));
    push.mockClear();
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it("인증할 수 있으면 로그인 확인 후 이 대회로 인증하러 간다", () => {
    const { requireLogin } = renderFab(createChallenge());

    fireEvent.click(
      screen.getByRole("button", { name: "certifyFab.CERTIFIABLE" }),
    );

    expect(requireLogin).toHaveBeenCalledOnce();
    expect(push).toHaveBeenCalledWith("/certify?raceId=7");
  });

  it("오늘 이미 인증했으면 E4-2 모달에서 내 인증카드 상세로 간다", () => {
    renderFab(
      createChallenge({
        currentWeek: createWeek({
          certifiedTodayByMe: true,
          certifiableToday: false,
          todayCertificationId: 31,
        }),
      }),
    );

    fireEvent.click(
      screen.getByRole("button", { name: "certifyFab.CERTIFIED_TODAY" }),
    );
    fireEvent.click(
      screen.getByRole("button", { name: "certifiedTodayViewCard" }),
    );

    expect(push).toHaveBeenCalledWith("/my/certifications/31");
    expect(screen.queryByText("certifiedTodayTitle")).toBeNull();
  });

  // 인증 id 가 없는 건 백엔드가 todayCertificationId 를 주기 전 응답이다
  it("오늘 이미 인증했는데 인증 id 가 없으면 E4-2 모달을 [확인] 으로 닫기만 한다", () => {
    const { requireLogin } = renderFab(
      createChallenge({
        currentWeek: createWeek({
          certifiedTodayByMe: true,
          certifiableToday: false,
        }),
      }),
    );

    fireEvent.click(
      screen.getByRole("button", { name: "certifyFab.CERTIFIED_TODAY" }),
    );

    expect(screen.getByText("certifiedTodayTitle")).not.toBeNull();
    expect(requireLogin).not.toHaveBeenCalled();
    expect(push).not.toHaveBeenCalled();

    fireEvent.click(
      screen.getByRole("button", { name: "certifiedTodayConfirm" }),
    );

    expect(screen.queryByText("certifiedTodayTitle")).toBeNull();
  });

  it("이번 주를 달성했으면 다음 챌린지 문구로 비활성이다", () => {
    renderFab(
      createChallenge({
        currentWeek: createWeek({
          myCertificationCount: 3,
          weekAchievedByMe: true,
          certifiableToday: false,
        }),
      }),
    );

    const fab = screen.getByRole("button", {
      name: "certifyFab.WEEK_ACHIEVED",
    }) as HTMLButtonElement;
    expect(fab.disabled).toBe(true);
  });

  it("인증이 마감되면 그리지 않는다", () => {
    const { container } = renderFab(
      createChallenge({ certificationClosedAt: "2026-10-27T11:59:00" }),
    );

    expect(container.firstChild).toBeNull();
  });

  it.each([
    [
      "BEFORE_START",
      createChallenge({ startDate: "2026-10-28", currentWeek: undefined }),
    ],
    [
      "RACE_DAY_ONLY",
      createChallenge({
        currentWeek: createWeek({ weekNumber: 8, certifiableToday: false }),
      }),
    ],
  ])("%s 이면 그 상태 문구로 비활성이다", (state, challenge) => {
    renderFab(challenge);

    const fab = screen.getByRole("button", {
      name: `certifyFab.${state}`,
    }) as HTMLButtonElement;
    expect(fab.disabled).toBe(true);
  });
});
