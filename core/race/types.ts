import {
  RaceRegion,
  RaceRegistrationStatus,
  RaceSort,
} from "@/core/race/enums";
import { ServerPagination } from "@/core/types";

/*
 * 대회 API 는 아직 백엔드에 없어(clrew-api 는 RaceService 만 있음) 예상 응답으로 정의했다.
 * 백엔드가 생기면 api.d.ts 의 components["schemas"][...] 별칭으로 바꾼다.
 */
export interface RaceSummary {
  id: number;
  name: string;
  shortName: string;
  startAt: string;
  location: string;
  region: RaceRegion;
  registrationStatus: RaceRegistrationStatus;
  imageUrl: string;
  interestCount: number;
  certificationCount: number;
}

export interface RaceDetail extends RaceSummary {
  communityId: number;
  introduction: string;
  distances: string[];
  registrationEndAt: string | null;
  registrationUrl: string | null;
  missionDistanceKm: number;
  interestedByMe: boolean;
  // 홈의 참여 챌린지 · 관심 이벤트 목록에 들어 있는지 ('대회에서 나가기' 대상)
  joinedByMe: boolean;
}

export interface RaceSearchParams extends Partial<ServerPagination> {
  keyword?: string;
  region?: RaceRegion;
  sortType?: RaceSort;
}

// 종료된 대회도 포함한다
export interface MyInterestRace {
  raceId: number;
  name: string;
  startAt: string;
}
