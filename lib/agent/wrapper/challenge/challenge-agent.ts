import { CheerEmoji } from "@/core/challenge/enums";
import {
  CertifiableRaceSearchParams,
  CertificationRequest,
  CertificationSearchParams,
  HomeFeedSearchParams,
} from "@/core/challenge/types";
import {
  typeSafeDelete,
  typeSafeGet,
  typeSafePost,
} from "@/lib/agent/type-safe-agent";

export const ChallengeAgent = {
  getChallenge: (raceId: number) =>
    typeSafeGet("/api/v1/public/races/{raceId}/challenge", { raceId }),

  getCertifications: (raceId: number, params: CertificationSearchParams) =>
    typeSafeGet("/api/v1/public/races/{raceId}/certifications", {
      raceId,
      ...params,
    }),

  getHomeFeed: (params: HomeFeedSearchParams) =>
    typeSafeGet("/api/v1/public/certifications/home-feed", params),

  getRaceChallenges: () => typeSafeGet("/api/v1/public/races/challenges"),

  getMyChallengeRaces: () =>
    typeSafeGet("/api/v1/client/members/me/challenge-races"),

  getBookmarkedRaceChallenges: () =>
    typeSafeGet("/api/v1/client/members/me/race-bookmarks/challenges"),

  getCertifiableRaces: (params: CertifiableRaceSearchParams) =>
    typeSafeGet("/api/v1/client/members/me/certifiable-races", params),

  // 기록은 query, 카드는 JSON 파트, 사진은 있을 때만 image 파트로 보낸다
  createCertification: ({ card, image, ...query }: CertificationRequest) => {
    const formData = new FormData();
    formData.append(
      "card",
      new Blob([JSON.stringify(card)], { type: "application/json" }),
    );
    if (image) formData.append("image", image);
    return typeSafePost("/api/v1/client/certifications", formData, query);
  },

  getMyCertifiedRaces: () =>
    typeSafeGet("/api/v1/client/members/me/certified-races"),

  getMyRaceCertifications: (raceId: number) =>
    typeSafeGet(
      "/api/v1/client/members/me/certified-races/{raceId}/certifications",
      { raceId },
    ),

  getMyCertification: (certificationId: number) =>
    typeSafeGet("/api/v1/client/members/me/certifications/{certificationId}", {
      certificationId,
    }),

  addReaction: (certificationId: number, emoji: CheerEmoji) =>
    typeSafePost(
      "/api/v1/client/certifications/{certificationId}/reactions/{emoji}",
      undefined,
      { certificationId, emoji },
    ),

  removeReaction: (certificationId: number, emoji: CheerEmoji) =>
    typeSafeDelete(
      "/api/v1/client/certifications/{certificationId}/reactions/{emoji}",
      { certificationId, emoji },
    ),
};
