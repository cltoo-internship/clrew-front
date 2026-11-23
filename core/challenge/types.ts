import {
  CertificationCardRatio,
  CertificationTemplate,
} from "@/core/challenge/enums";
import { RunningKeyword, RunningPace } from "@/core/member/enums";
import { ServerPagination } from "@/core/types";
import { components } from "@/public/generated/types/api";

export type ChallengeSummary =
  components["schemas"]["ChallengeSummaryResponse"];

export type ChallengeWeek = components["schemas"]["ChallengeWeekResponse"];

export type ChallengePreviousWeek =
  components["schemas"]["ChallengePreviousWeekResponse"];

// 오늘 인증한 회원. 최근 인증 순으로 최대 4명이 오고, 탈퇴 회원은 memberName 이 없다
export type TodayCertifiedMember =
  components["schemas"]["TodayCertifiedMemberResponse"];

// 커뮤니티 탭 함께 달려요(E5-2). 진행 중인 주차가 있는 관심 대회만 대회일 가까운 순으로 온다
export type BookmarkedRaceChallenge =
  components["schemas"]["BookmarkedRaceChallengeResponse"];

export type CertificationFeedView = "LATEST" | "ALL";

export type ChallengePhase = "BEFORE_START" | "IN_PROGRESS" | "CLOSED";

// 함께 달려요 탭의 인증 버튼 상태.
// NOT_CERTIFIABLE 은 진행 중인데 서버가 인증 불가(certifiableToday false)로 주거나 이번 주 값이 없을 때다.
// 8주차도 다른 주차처럼 기간 안 아무 날이나 인증하므로 "대회 당일만" 상태는 없다
export type CertifyButtonState =
  | "CLOSED"
  | "BEFORE_START"
  | "WEEK_ACHIEVED"
  | "CERTIFIED_TODAY"
  | "CERTIFIABLE"
  | "NOT_CERTIFIABLE";

// 진행 중인 주차 하나만 보고 정하는 인증 상태. 커뮤니티 탭(E5)처럼 마감·시작 전 대회가 오지 않는 곳에서 쓴다
export type CurrentWeekCertifyState = Exclude<
  CertifyButtonState,
  "CLOSED" | "BEFORE_START"
>;

export type Certification = components["schemas"]["CertificationFeedResponse"];

export type CertificationCardDesign =
  components["schemas"]["CertificationCardDesign"];

export type CardRecord = components["schemas"]["CardRecord"];

export type CardSticker = components["schemas"]["CardSticker"];

export type CertificationReaction =
  components["schemas"]["CertificationReactionResponse"];

export type HomeCertificationFeed =
  components["schemas"]["HomeCertificationFeedResponse"];

export interface HomeFeedSearchParams {
  interestKeywords?: RunningKeyword[];
  runningPace?: RunningPace;
}

export type RaceChallengeListItem =
  components["schemas"]["RaceChallengeListItemResponse"];

export type MyChallengeRace = components["schemas"]["MyChallengeRaceResponse"];

// 홈의 인증 버튼 상태
export type HomeCertifyButtonState =
  | "CERTIFIABLE"
  | "CERTIFIED_TODAY"
  | "NOT_CERTIFIABLE";

export type CertifiableWeek = components["schemas"]["CertifiableWeekResponse"];

export type CertifiableRace = components["schemas"]["CertifiableRaceResponse"];

export type CreateCertificationResponse =
  components["schemas"]["CreateCertificationResponse"];

// 인증 완료 화면에 필요한 값. 등록 응답이나, 재시도 복구로 다시 불러온 대회로 만든다
export type CertificationResultView = Pick<
  CreateCertificationResponse,
  "weekNumber" | "races"
>;

// 최근 인증 대회 순. totalCertificationCount 는 여러 대회를 함께 인증한 카드를 한 번만 센다
export type MyCertifiedRaces =
  components["schemas"]["MyCertifiedRacesResponse"];

// latestWeek 는 이 대회에서 가장 최근 인증이 속한 주차다
export type MyCertifiedRace = components["schemas"]["MyCertifiedRaceResponse"];

export type MyRaceCertifications =
  components["schemas"]["MyRaceCertificationsResponse"];

export type MyCertificationWeek =
  components["schemas"]["MyCertificationWeekResponse"];

export type MyCertification = components["schemas"]["MyCertificationResponse"];

export type CertificationSearchParams = Partial<
  Pick<ServerPagination, "page" | "size">
>;

export interface CertifiableRaceSearchParams {
  includeRaceId?: number;
}

// 카드를 그리는 데 필요한 값만 받는다. 작성 중인 카드와 저장된 인증 모두 이 모양으로 넘긴다
export type CertificationCardData = Pick<
  Certification,
  "imageUrl" | "card" | "runDate" | "distanceKm" | "durationSeconds"
>;

export interface CardFigures {
  distance: string;
  clock: string;
  pace: string;
  date: string;
  monthDay: string;
}

export interface CardTemplateProps {
  figures: CardFigures;
  ratio: CertificationCardRatio;
  colorIndex: number;
}

// 기록은 query, card 와 image 는 multipart 파트로 보낸다. image 는 사진 카드에만 있다
export interface CertificationRequest {
  raceIds: number[];
  distanceKm: number;
  durationSeconds: number;
  card: CertificationCardDesign;
  image: File | null;
}

// 만드는 중인 카드. 템플릿을 고르기 전에는 template 이 null 이다
export interface CertificationCardDraft {
  template: CertificationTemplate | null;
  colorIndex: number;
  record: CardRecord | null;
  stickers: CardSticker[];
}

// 기록 입력 휠 한 칸의 값. null 은 아직 고르지 않은 "--" 다
export type RecordWheelValue = number | null;

// 거리는 "5.20", 시간은 "00:28:51" 문자열로 둔다 (휠에서 고른 값을 joinDistanceWheelValues · joinDurationWheelValues 로 만든다)
export interface CertificationFormValues {
  raceIds: number[];
  distanceKm: string;
  duration: string;
  image: File | null;
  draft: CertificationCardDraft;
}

// 4:5 피드에서도 잘리지 않는 위치다
export const DEFAULT_CARD_RECORD: CardRecord = {
  style: 4,
  color: "WHITE",
  x: 50,
  y: 74,
  scale: 1,
  rotation: 0,
};

// 8주 커리큘럼: 대회일 기준 56일(7일 × 8주). 주차와 달성 횟수는 응답 값을 쓴다
export const CHALLENGE_WEEK_COUNT = 8;
