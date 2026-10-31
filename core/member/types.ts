import { RunningKeyword, RunningPace } from "@/core/member/enums";
import { RaceSummary } from "@/core/race/types";
import { components } from "@/public/generated/types/api";

export type MyProfile = components["schemas"]["MyProfileResponse"];

// 온보딩 API 는 백엔드에 아직 없어 mock 으로 응답한다. 관심 대회를 관심 이벤트로 바로 등록할지는 정해지지 않아 id 만 보낸다
export interface OnboardingRequest {
  interestKeywords: RunningKeyword[];
  runningPace: RunningPace | null;
  interestRaceIds: number[];
}

export interface OnboardingFormValues {
  interestKeywords: RunningKeyword[];
  runningPace: RunningPace | null;
  // 선택한 대회 칩을 그리려고 이름까지 들고 있고, 서버에는 id 만 보낸다
  interestRaces: Pick<RaceSummary, "id" | "shortName">[];
}
