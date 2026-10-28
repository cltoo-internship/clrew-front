import {
  RaceRegion,
  RaceRegistrationStatus,
  RaceSort,
} from "@/core/race/enums";
import { ServerPagination } from "@/core/types";

/*
 * 대회 API 는 아직 백엔드에 없다 (clrew-api 는 RaceService 만 있음). 와이어프레임 기준으로 예상 응답을 정의했고,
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
  course: string;
  distances: string[];
  registrationEndAt: string | null;
  registrationUrl: string | null;
  missionDistanceKm: number;
  interestedByMe: boolean;
}

export interface RaceSearchParams extends Partial<ServerPagination> {
  keyword?: string;
  region?: RaceRegion;
  sortType?: RaceSort;
}

export interface MyInterestRace {
  raceId: number;
  shortName: string;
  startAt: string;
  interestCount: number;
}
