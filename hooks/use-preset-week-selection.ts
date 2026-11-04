import { useEffect, useRef } from "react";

import { CertifiableWeek } from "@/core/challenge/types";
import { findInitialWeek, getSelectableRaceIds } from "@/core/challenge/utils";

// 대회 상세에서 들어오면 그 대회의 주차를 고른 상태로 시작한다
export function usePresetWeekSelection(
  weeks: CertifiableWeek[],
  presetRaceId: number | null,
  onSelect: (raceIds: number[]) => void,
) {
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;

  useEffect(() => {
    const week = findInitialWeek(weeks, presetRaceId);
    if (week) onSelectRef.current(getSelectableRaceIds(week));
  }, [weeks, presetRaceId]);
}
