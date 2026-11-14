import { RunningKeyword, RunningPace } from "@/core/member/enums";
import { RaceSort } from "@/core/race/enums";
import { ServerPagination } from "@/core/types";
import { components } from "@/public/generated/types/api";

export type RaceSummary = components["schemas"]["RaceSummaryResponse"];

export type RaceDetail = components["schemas"]["RaceDetailResponse"];

// 이벤트 상세 "N명이 함께 달리는 중!" 옆 겹친 프로필. 탈퇴 회원은 memberName 이 없다
export type RaceCertifiedMember =
  components["schemas"]["RaceCertifiedMemberResponse"];

// keyword 는 대회명·장소 부분 일치. 오늘 이후 열리는 대회만 가까운 순으로 온다.
// sort 는 Spring Pageable 정렬(string[])이 아니라 대회 API 의 정렬 기준(RaceSort) 하나라서 ServerPagination 의 sort 를 뺀다
export interface RaceSearchParams
  extends Partial<Omit<ServerPagination, "sort">> {
  keyword?: string;
  sort?: RaceSort;
  interestKeywords?: RunningKeyword[];
  runningPace?: RunningPace;
  // 주지 않으면 추천 정렬일 때만 접수 중인 대회로 거른다
  openOnly?: boolean;
}

// 이벤트 상세 탭. info 정보 나눠요(기본, 쿼리 없음) / run 함께 달려요(?tab=run)
export type RaceDetailTab = "info" | "run";

// 종료된 대회도 포함하고 뒤에 둔다
export type MyBookmarkedRace =
  components["schemas"]["MyBookmarkedRaceResponse"];

export type RaceUpdateRequest = components["schemas"]["RaceUpdateRequest"];

// 관리자 대회 수정 폼. input 값이라 모두 문자열이고 빈 문자열은 "없음"이다
export interface RaceUpdateFormValues {
  name: string;
  location: string;
  startAt: string;
  imageUrl: string;
  registrationStartDate: string;
  registrationEndDate: string;
  registrationUrl: string;
}

// 관리자 대회 가져오기(POST /api/v1/admin/races/fetch) 결과. failedCount 는 저장에 실패한 대회 수
export type RaceFetchResponse = components["schemas"]["RaceFetchResponse"];
