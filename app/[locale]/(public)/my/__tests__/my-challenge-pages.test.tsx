import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import MyCertificationPage from "@/app/[locale]/(public)/my/certifications/[certificationId]/page";
import MyChallengeRecordPage from "@/app/[locale]/(public)/my/challenges/[raceId]/page";
import { MyCertification, MyRaceCertifications } from "@/core/challenge/types";

const { hooks } = vi.hoisted(() => {
  const hooks: {
    record: unknown;
    certification: unknown;
    isLoading: boolean;
  } = { record: null, certification: null, isLoading: false };
  return { hooks };
});

vi.mock("next-intl", () => ({
  useTranslations: () => (key: string, values?: Record<string, unknown>) =>
    values ? `${key}:${JSON.stringify(values)}` : key,
}));
vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    ...props
  }: React.AnchorHTMLAttributes<HTMLAnchorElement>) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));
vi.mock("@/components/layout/nav-bar", () => ({
  NavBar: ({ title }: { title?: string }) => <h1>{title}</h1>,
}));
vi.mock("@/components/race/dday-badge", () => ({
  DdayBadge: () => <span>D-11</span>,
}));
vi.mock("@/components/layout/bottom-action-bar", () => ({
  BottomActionBar: ({ children }: { children: React.ReactNode }) => (
    <div>{children}</div>
  ),
}));
vi.mock("@/components/challenge/card/certification-card-share-sheet", () => ({
  CertificationCardShareSheet: () => null,
}));
vi.mock("@/hooks/use-require-login-page", () => ({
  useRequireLoginPage: () => ({ isReady: true }),
}));
vi.mock("@/hooks/agent-query/use-my-race-certifications", () => ({
  useMyRaceCertifications: () => ({
    record: hooks.record,
    isLoading: hooks.isLoading,
  }),
}));
vi.mock("@/hooks/agent-query/use-my-certification", () => ({
  useMyCertification: () => ({
    certification: hooks.certification,
    isLoading: hooks.isLoading,
  }),
}));

const CERTIFICATION: MyCertification = {
  id: 3,
  card: { template: "BASIC", colorIndex: 0, stickers: [] },
  runDate: "2026-10-27",
  distanceKm: 5.2,
  durationSeconds: 1788,
  reactions: [
    { emoji: "CLAP", count: 4, reactedByMe: false },
    { emoji: "FIRE", count: 12, reactedByMe: true },
    { emoji: "MUSCLE", count: 5, reactedByMe: false },
  ],
};

const RECORD: MyRaceCertifications = {
  raceId: 7,
  name: "서울마라톤",
  startAt: "2026-11-15T09:00:00",
  firstWeekNumber: 4,
  currentWeekNumber: 6,
  certificationCount: 4,
  totalDistanceKm: 20.8,
  achievedWeekNumbers: [5],
  weeks: [
    {
      weekNumber: 6,
      missionTitle: "대회 당일 장비로 달려보기",
      myCertificationCount: 2,
      requiredCount: 3,
      weekAchievedByMe: false,
      certifications: [CERTIFICATION],
    },
    {
      weekNumber: 5,
      missionTitle: "평소보다 긴 거리 도전하기",
      myCertificationCount: 3,
      requiredCount: 3,
      weekAchievedByMe: true,
      certifications: [{ ...CERTIFICATION, id: 2, reactions: [] }],
    },
  ],
};

const renderRecord = (record: MyRaceCertifications | null = RECORD) => {
  hooks.record = record;
  return render(<MyChallengeRecordPage params={{ raceId: "7" }} />);
};

const renderCertification = (certification: MyCertification | null) => {
  hooks.certification = certification;
  return render(<MyCertificationPage params={{ certificationId: "3" }} />);
};

describe("M1-2-1 대회별 인증 기록", () => {
  beforeEach(() => {
    hooks.isLoading = false;
  });

  afterEach(cleanup);

  it("진행 중이면 참여 시작 주차와 현재 주차를 보여 준다", () => {
    renderRecord();

    expect(
      screen.getByText('ongoingSummary:{"joinedWeek":4,"currentWeek":6}'),
    ).not.toBeNull();
    expect(screen.getByText("D-11")).not.toBeNull();
  });

  it("현재 주차가 없으면 종료 요약을 보여 준다", () => {
    renderRecord({ ...RECORD, currentWeekNumber: undefined });

    expect(
      screen.getByText('endedSummary:{"achieved":1,"total":8}'),
    ).not.toBeNull();
    expect(screen.queryByText("D-11")).toBeNull();
  });

  it("주차 헤더에 미션과 진행, 달성을 구분해 보여 준다", () => {
    renderRecord();

    expect(
      screen.getByText(
        'weekTitle:{"week":6,"mission":"대회 당일 장비로 달려보기"}',
      ),
    ).not.toBeNull();
    expect(
      screen.getByText('weekProgress:{"count":2,"goal":3}'),
    ).not.toBeNull();
    expect(
      screen.getByText('weekAchieved:{"count":3,"goal":3}'),
    ).not.toBeNull();
  });

  it("썸네일은 상위 이모지 2개, 전체 수, 러닝 날짜를 보여 주고 상세로 간다", () => {
    const { container } = renderRecord();

    expect(screen.getByText("🔥")).not.toBeNull();
    expect(screen.getByText("💪")).not.toBeNull();
    expect(screen.queryByText("👏")).toBeNull();
    expect(screen.getByText("21")).not.toBeNull();
    expect(screen.getAllByText("10.27(화)").length).toBe(2);
    expect(
      container.querySelector('a[href="/my/certifications/3"]'),
    ).not.toBeNull();
    expect(container.querySelectorAll("[data-reaction-summary]").length).toBe(
      1,
    );
  });

  it("기록이 없으면 없음 안내를 보여 준다", () => {
    renderRecord(null);

    expect(screen.getByText("notFoundTitle")).not.toBeNull();
  });
});

describe("M1-2-2 인증카드 상세", () => {
  beforeEach(() => {
    hooks.isLoading = false;
  });

  afterEach(cleanup);

  it("거리, 시간, 페이스, 날짜를 보여 준다", () => {
    renderCertification(CERTIFICATION);

    expect(screen.getByText("5.20 km")).not.toBeNull();
    expect(screen.getByText("29:48")).not.toBeNull();
    expect(screen.getByText(`5'44"/km`)).not.toBeNull();
    expect(screen.getByText("10.27(화)")).not.toBeNull();
  });

  it("받은 응원은 버튼 없이 표시만 한다", () => {
    renderCertification(CERTIFICATION);

    expect(screen.getByText("reactionsTitle")).not.toBeNull();
    expect(screen.getByText("12").className).toContain("bg-brand-50");
    expect(screen.getByText("12").className).not.toContain("bg-gray-800");
    expect(screen.queryByRole("button", { name: /🔥/ })).toBeNull();
    expect(screen.queryByRole("button", { name: /응원|cheer/ })).toBeNull();
  });

  it("받은 응원이 없으면 영역을 숨긴다", () => {
    renderCertification({ ...CERTIFICATION, reactions: [] });

    expect(screen.queryByText("reactionsTitle")).toBeNull();
  });

  it("공유 버튼이 있고, 없는 인증은 없음 안내를 보여 준다", () => {
    renderCertification(CERTIFICATION);
    expect(screen.getByRole("button", { name: "shareCard" })).not.toBeNull();
    cleanup();

    renderCertification(null);
    expect(screen.getByText("notFoundTitle")).not.toBeNull();
  });
});
