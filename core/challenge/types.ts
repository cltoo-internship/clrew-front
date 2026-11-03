import {
  CardDecorationKind,
  CertificationCardRatio,
  CertificationTemplate,
  CheerEmoji,
} from "@/core/challenge/enums";
import { ServerPagination } from "@/core/types";

/*
 * 챌린지(함께 달려요) · 러닝 인증 API 는 아직 백엔드에 없어 예상 응답으로 정의했다.
 * 백엔드가 생기면 api.d.ts 의 components["schemas"][...] 별칭으로 바꾼다.
 */

// 목표 인원은 5명 단위로, 채우면 다음 5명으로 올라간다. 미션 거리를 채운 인증만 센다.
export const CHALLENGE_GOAL_STEP = 5;

export interface ChallengeSummary {
  raceId: number;
  missionDistanceKm: number;
  certificationCount: number;
  goalCount: number;
  // 마지막 인증으로 목표를 막 채웠으면 그 목표와 마지막으로 기여한 러너
  achievedGoal: { goalCount: number; contributorName: string | null } | null;
  certifiedByMe: boolean;
  // 인증 · 집계 마감 일시. 프론트에서 계산하지 않고 이 값을 쓴다
  certificationClosedAt: string;
}

export interface CertificationReaction {
  emoji: CheerEmoji;
  count: number;
  reactedByMe: boolean;
}

// x, y 는 카드 안 위치(%)
export interface CardDecoration {
  kind: CardDecorationKind;
  text: string;
  x: number;
  y: number;
}

export interface CertificationCardDesign {
  template: CertificationTemplate;
  ratio: CertificationCardRatio;
  showRecord: boolean;
  showRaceName: boolean;
  decorations: CardDecoration[];
}

// raceId · raceShortName · missionDistanceKm 은 조회한 대회 기준 (홈 피드는 첫 번째 대회)
export interface Certification {
  id: number;
  raceId: number;
  raceShortName: string;
  missionDistanceKm: number;
  memberId: number;
  memberName: string | null;
  imageUrl: string | null;
  card: CertificationCardDesign;
  runDate: string;
  distanceKm: number;
  durationSeconds: number;
  reactions: CertificationReaction[];
  mine: boolean;
  createdAt: string;
}

// 홈 캐러셀: 챌린지 참여자면 참여 이벤트의 최신 인증, 아니면 추천 이벤트의 최신 인증
export interface HomeCertificationFeed {
  personalized: boolean;
  recommendedRaceShortName: string | null;
  certifications: Certification[];
}

export interface MyChallengeRace {
  raceId: number;
  name: string;
  startAt: string;
  missionDistanceKm: number;
}

// 러닝 인증 화면에 보이는 참여 중인 챌린지
export interface CertifiableRace {
  raceId: number;
  name: string;
  startAt: string;
  missionDistanceKm: number;
  myCertification: {
    runDate: string;
    distanceKm: number;
    succeeded: boolean;
  } | null;
}

export interface CertifiableRaceSearchParams {
  // 이벤트 상세에서 들어오면 참여 전이어도 그 대회를 목록에 넣는다
  includeRaceId?: number;
}

export type CertificationSearchParams = Partial<ServerPagination>;

// multipart 로 보낸다 (image 는 선택). 같은 미션의 챌린지 여러 개를 한 번에 인증한다
export interface CertificationRequest {
  raceIds: number[];
  distanceKm: number;
  durationSeconds: number;
  card: CertificationCardDesign;
  image: File | null;
}

export interface CreateCertificationResponse {
  certificationId: number;
  // 미션 거리를 채웠는지. 못 채워도 인증은 저장되고 챌린지에는 '−' 로 표시된다
  succeeded: boolean;
  races: { raceId: number; name: string }[];
}

export interface ChallengeResult {
  raceId: number;
  raceName: string;
  raceShortName: string;
  missionDistanceKm: number;
  succeeded: boolean;
}

// 본인만 볼 수 있고 수정 · 삭제할 수 없다
export interface MyCertification {
  id: number;
  imageUrl: string | null;
  card: CertificationCardDesign;
  runDate: string;
  distanceKm: number;
  durationSeconds: number;
  results: ChallengeResult[];
}

// 8주 커리큘럼: 대회일 기준 56일(7일 × 8주). 1~7주차는 주 3회, 8주차는 대회 당일 1회 인증하면 주간 목표 달성
export const CHALLENGE_WEEK_COUNT = 8;

// 마이 · 챌린지 인증 내역: 한 번이라도 인증한 대회
export interface MyChallengeHistoryRace {
  raceId: number;
  name: string;
  startAt: string;
  myCertificationCount: number;
}

export type MyChallengeWeekCertification = Pick<
  MyCertification,
  "id" | "imageUrl" | "card" | "runDate" | "distanceKm" | "durationSeconds"
> & { reactions: CertificationReaction[] };

export interface MyChallengeWeek {
  week: number;
  missionTitle: string;
  goalCount: number;
  certifications: MyChallengeWeekCertification[];
}

// 대회별 인증 기록. weeks 는 인증이 있는 주차만 최신 주차부터 담는다. 대회가 끝났으면 currentWeek 는 null
export interface MyChallengeRecord {
  raceId: number;
  name: string;
  shortName: string;
  startAt: string;
  missionDistanceKm: number;
  joinedWeek: number;
  currentWeek: number | null;
  certificationCount: number;
  totalDistanceKm: number;
  achievedWeeks: number[];
  weeks: MyChallengeWeek[];
}

export interface CertificationFormValues {
  raceIds: number[];
  distanceKm: string;
  duration: string;
  image: File | null;
  card: CertificationCardDesign;
}

export type CertificationCardData = Pick<
  Certification,
  | "raceShortName"
  | "missionDistanceKm"
  | "memberName"
  | "imageUrl"
  | "card"
  | "runDate"
  | "distanceKm"
  | "durationSeconds"
>;
