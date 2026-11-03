import { RunningKeyword, RunningPace } from "@/core/member/enums";
import { RaceSummary } from "@/core/race/types";
import { components } from "@/public/generated/types/api";

export type MyProfile = components["schemas"]["MyProfileResponse"];

// 관심 대회(bookmarkedRaceIds)는 서버가 관심 이벤트(북마크)로 등록한다
export type OnboardingRequest = components["schemas"]["OnboardingRequest"];

export interface OnboardingFormValues {
  interestKeywords: RunningKeyword[];
  runningPace: RunningPace | null;
  // 선택한 대회 칩을 그리려고 이름까지 들고 있고, 서버에는 id 만 보낸다
  bookmarkedRaces: Pick<RaceSummary, "id" | "name">[];
}
