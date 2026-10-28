import { CheerEmoji } from "@/core/challenge/enums";
import {
  CertificationRequest,
  CertificationSearchParams,
} from "@/core/challenge/types";
import { mockApi } from "@/lib/mock/mock-api";
import { ChallengeMock } from "@/lib/mock/mock-challenge";

/*
 * 챌린지(함께 달려요)·러닝 인증 API. 백엔드가 없어 mockApi 로 응답한다.
 * createCertification 은 연동 시 FormData(image + 기록)로 typeSafePost 한다.
 */
export const ChallengeAgent = {
  getChallenge: (raceId: number) =>
    mockApi("get", "/api/v1/public/races/{raceId}/challenge", () =>
      ChallengeMock.getChallenge(raceId),
    ),

  getCertifications: (raceId: number, params: CertificationSearchParams) =>
    mockApi("get", "/api/v1/public/races/{raceId}/certifications", () =>
      ChallengeMock.getCertifications(raceId, params),
    ),

  getHomeFeed: () =>
    mockApi("get", "/api/v1/public/certifications/home-feed", () =>
      ChallengeMock.getHomeFeed(),
    ),

  getMyChallengeRaces: () =>
    mockApi("get", "/api/v1/client/members/me/challenge-races", () =>
      ChallengeMock.getMyChallengeRaces(),
    ),

  getCertifiableRaces: () =>
    mockApi("get", "/api/v1/client/members/me/certifiable-races", () =>
      ChallengeMock.getCertifiableRaces(),
    ),

  createCertification: (raceId: number, body: CertificationRequest) =>
    mockApi("post", "/api/v1/client/races/{raceId}/certifications", () =>
      ChallengeMock.createCertification(raceId, body),
    ),

  addReaction: (certificationId: number, emoji: CheerEmoji) =>
    mockApi(
      "post",
      "/api/v1/client/certifications/{certificationId}/reactions/{emoji}",
      () => ChallengeMock.addReaction(certificationId, emoji),
    ),

  removeReaction: (certificationId: number, emoji: CheerEmoji) =>
    mockApi(
      "delete",
      "/api/v1/client/certifications/{certificationId}/reactions/{emoji}",
      () => ChallengeMock.removeReaction(certificationId, emoji),
    ),
};
