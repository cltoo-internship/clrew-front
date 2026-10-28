import { CertificationTemplate, CheerEmoji } from "@/core/challenge/enums";
import { ServerPagination } from "@/core/types";

/*
 * 챌린지(함께 달려요)·러닝 인증 API 는 아직 백엔드에 없다. 와이어프레임 기준 예상 응답이며,
 * 백엔드가 생기면 api.d.ts 의 components["schemas"][...] 별칭으로 바꾼다.
 */
export interface ChallengeSummary {
  raceId: number;
  missionDistanceKm: number;
  certificationCount: number;
  goalCount: number;
  certifiedByMe: boolean;
}

export interface CertificationReaction {
  emoji: CheerEmoji;
  count: number;
  reactedByMe: boolean;
}

export interface Certification {
  id: number;
  raceId: number;
  raceShortName: string;
  missionDistanceKm: number;
  memberId: number;
  memberName: string | null;
  imageUrl: string | null;
  template: CertificationTemplate;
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
  shortName: string;
  startAt: string;
  missionDistanceKm: number;
  certificationCount: number;
}

export interface CertifiableRace {
  raceId: number;
  name: string;
  shortName: string;
  startAt: string;
  missionDistanceKm: number;
  certifiedByMe: boolean;
}

export type CertificationSearchParams = Partial<ServerPagination>;

// multipart 로 보낸다 (image 는 선택)
export interface CertificationRequest {
  distanceKm: number;
  durationSeconds: number;
  template: CertificationTemplate;
  image: File | null;
}

export interface CreateCertificationResponse {
  certificationId: number;
  certificationOrder: number;
}
