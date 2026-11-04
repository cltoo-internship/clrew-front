import { CheerEmoji } from "@/core/challenge/enums";
import {
  CertifiableRaceSearchParams,
  CertificationRequest,
  CertificationSearchParams,
} from "@/core/challenge/legacy-types";
import { mockApi } from "@/lib/mock/mock-api";
import { ChallengeMock } from "@/lib/mock/mock-challenge";

/*
 * 아직 옮기지 않은 화면이 쓰는 옛 챌린지 응답. 실제 API 는 lib/agent/wrapper/challenge/challenge-agent.ts 에 있다.
 * 화면을 모두 옮기면 이 파일을 지운다.
 */
export const ChallengeMockAgent = {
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

  getMyChallengeHistory: () =>
    mockApi("get", "/api/v1/client/members/me/challenge-history", () =>
      ChallengeMock.getMyChallengeHistory(),
    ),

  getMyChallengeRecord: (raceId: number) =>
    mockApi(
      "get",
      "/api/v1/client/members/me/challenge-races/{raceId}/certifications",
      () => ChallengeMock.getMyChallengeRecord(raceId),
    ),

  getCertifiableRaces: (params: CertifiableRaceSearchParams) =>
    mockApi("get", "/api/v1/client/members/me/certifiable-races", () =>
      ChallengeMock.getCertifiableRaces(params),
    ),

  createCertification: (body: CertificationRequest) =>
    mockApi("post", "/api/v1/client/certifications", () =>
      ChallengeMock.createCertification(body),
    ),

  getMyCertifications: () =>
    mockApi("get", "/api/v1/client/members/me/certifications", () =>
      ChallengeMock.getMyCertifications(),
    ),

  getMyCertification: (certificationId: number) =>
    mockApi(
      "get",
      "/api/v1/client/members/me/certifications/{certificationId}",
      () => ChallengeMock.getMyCertification(certificationId),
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
