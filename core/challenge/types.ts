import { CertificationCardRatio } from "@/core/challenge/enums";
import { ServerPagination } from "@/core/types";
import { components } from "@/public/generated/types/api";

export type ChallengeSummary =
  components["schemas"]["ChallengeSummaryResponse"];

export type ChallengeWeek = components["schemas"]["ChallengeWeekResponse"];

export type ChallengePreviousWeek =
  components["schemas"]["ChallengePreviousWeekResponse"];

export type Certification = components["schemas"]["CertificationFeedResponse"];

export type CertificationCardDesign =
  components["schemas"]["CertificationCardDesign"];

export type CardRecord = components["schemas"]["CardRecord"];

export type CardSticker = components["schemas"]["CardSticker"];

export type CertificationReaction =
  components["schemas"]["CertificationReactionResponse"];

export type HomeCertificationFeed =
  components["schemas"]["HomeCertificationFeedResponse"];

export type MyChallengeRace = components["schemas"]["MyChallengeRaceResponse"];

export type CertifiableWeek = components["schemas"]["CertifiableWeekResponse"];

export type CertifiableRace = components["schemas"]["CertifiableRaceResponse"];

export type CreateCertificationResponse =
  components["schemas"]["CreateCertificationResponse"];

export type MyCertifiedRaces =
  components["schemas"]["MyCertifiedRacesResponse"];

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

// 8주 커리큘럼: 대회일 기준 56일(7일 × 8주). 주차와 달성 횟수는 응답 값을 쓴다
export const CHALLENGE_WEEK_COUNT = 8;
