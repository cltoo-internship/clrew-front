import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { CertifiableWeek } from "@/core/challenge/types";
import { usePresetWeekSelection } from "@/hooks/use-preset-week-selection";

const WEEKS: CertifiableWeek[] = [
  {
    weekNumber: 6,
    missionTitle: "미션",
    races: [
      {
        raceId: 1,
        name: "대회 1",
        startAt: "2026-11-15T08:00:00",
        certificationClosedAt: "2026-11-15T23:59:00",
        myCertificationCount: 0,
        requiredCount: 3,
        certifiedTodayByMe: false,
        weekAchievedByMe: false,
      },
      {
        raceId: 2,
        name: "대회 2",
        startAt: "2026-11-15T08:00:00",
        certificationClosedAt: "2026-11-15T23:59:00",
        myCertificationCount: 1,
        requiredCount: 3,
        certifiedTodayByMe: true,
        weekAchievedByMe: false,
      },
    ],
  },
];

describe("usePresetWeekSelection", () => {
  it("주차를 받으면 preset 대회의 주차에서 고를 수 있는 대회를 고른다", () => {
    const onSelect = vi.fn();
    const { rerender } = renderHook(
      ({ weeks }) => usePresetWeekSelection(weeks, 2, onSelect),
      { initialProps: { weeks: [] as CertifiableWeek[] } },
    );

    expect(onSelect).not.toHaveBeenCalled();

    rerender({ weeks: WEEKS });

    expect(onSelect).toHaveBeenCalledOnce();
    expect(onSelect).toHaveBeenCalledWith([1]);
  });

  it("preset 이 없으면 고르지 않는다", () => {
    const onSelect = vi.fn();

    renderHook(() => usePresetWeekSelection(WEEKS, null, onSelect));

    expect(onSelect).not.toHaveBeenCalled();
  });
});
