import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { CertificationCompletion } from "@/app/[locale]/(public)/certify/_components/certification-completion";
import { CertificationResultView } from "@/core/challenge/types";

const { replace, share } = vi.hoisted(() => ({
  replace: vi.fn(),
  share: vi.fn(),
}));

vi.mock("next-intl", () => ({
  useTranslations: () => (key: string, values?: Record<string, unknown>) =>
    values ? `${key}:${JSON.stringify(values)}` : key,
}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace }) }));
vi.mock("@/hooks/use-element-image-share", () => ({
  useElementImageShare: () => ({ pendingTarget: null, share }),
}));
vi.mock("@/hooks/use-race-formatter", () => ({
  useRaceFormatter: () => ({ formatDday: () => "D-5" }),
}));

const race = (raceId: number, name: string) => ({
  raceId,
  name,
  startAt: "2026-11-15T09:00:00",
  myCertificationCount: 2,
  requiredCount: 3,
  weekAchievedByMe: false,
});

const CERTIFICATION = {
  imageUrl: null,
  runDate: "2026-10-27",
  distanceKm: 5.2,
  durationSeconds: 1788,
  card: {
    template: "BASIC" as const,
    colorIndex: 0,
    record: null,
    stickers: [],
  },
};

const renderCompletion = (races: CertificationResultView["races"]) =>
  render(
    <CertificationCompletion
      result={{ weekNumber: 6, races }}
      certification={CERTIFICATION}
      exitPath="/races/7?tab=run"
    />,
  );

describe("CertificationCompletion", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it("대표 대회의 주차 진행 문구를 보여 준다", () => {
    renderCompletion([race(1, "첫 대회"), race(2, "둘째 대회")]);

    expect(
      screen.queryByText('oneMore:{"weekNumber":6,"count":2,"required":3}'),
    ).not.toBeNull();
    expect(screen.queryByText("첫 대회")).not.toBeNull();
    expect(screen.queryByText("둘째 대회")).toBeNull();
  });

  it("대회가 하나면 +n 을 보여 주지 않는다", () => {
    renderCompletion([race(1, "첫 대회")]);

    expect(screen.queryByText(/moreRaces/)).toBeNull();
  });

  it("+n 을 누르면 대회 시트가 열리고 대회로 가는 링크가 있다", () => {
    renderCompletion([race(1, "첫 대회"), race(2, "둘째 대회")]);

    fireEvent.click(screen.getByText('moreRaces:{"count":1}'));

    const links = screen
      .getAllByRole("link", { hidden: true })
      .map(link => link.getAttribute("href"));
    expect(links).toEqual([
      "/races/1?tab=run",
      "/races/1?tab=run",
      "/races/2?tab=run",
    ]);
  });

  it("대표 대회 칩은 대회 이름을 12자까지만 보여 주고 함께 달려요로 간다", () => {
    renderCompletion([race(1, "2026 JTBC 서울마라톤 5km 챌린지")]);

    const chip = screen.getByRole("link", {
      name: "2026 JTBC 서울마라톤 5km 챌린지",
    });
    expect(chip.getAttribute("href")).toBe("/races/1?tab=run");
    expect(chip.textContent).toBe("2026 JTBC 서울...");
  });

  it("[확인]과 [✕]는 진입 화면으로 바꿔 간다", () => {
    renderCompletion([race(1, "첫 대회")]);

    fireEvent.click(screen.getByText("confirm"));
    fireEvent.click(screen.getByLabelText("close"));

    expect(replace).toHaveBeenCalledTimes(2);
    expect(replace).toHaveBeenCalledWith("/races/7?tab=run");
  });

  it("[저장하기]는 카드 이미지를 저장한다", () => {
    renderCompletion([race(1, "첫 대회")]);

    fireEvent.click(screen.getByText("save"));

    expect(share).toHaveBeenCalledWith("SAVE");
  });
});
