import { StatusCodes } from "http-status-codes";

import { CheerEmoji } from "@/core/challenge/enums";
import {
  CertifiableRace,
  Certification,
  CertificationRequest,
  CertificationSearchParams,
  ChallengeSummary,
  CreateCertificationResponse,
  HomeCertificationFeed,
  MyChallengeRace,
} from "@/core/challenge/types";
import { isRaceEnded } from "@/core/race/utils";
import { PageResponse } from "@/core/types";
import {
  findLoggedInMemberId,
  mockBadRequest,
  MockApiError,
  mockNotFound,
  requireLoggedInMemberId,
  toPage,
} from "@/lib/mock/mock-api";
import { certifications, nextId, races } from "@/lib/mock/mock-db";
import { findMemberName } from "@/lib/mock/mock-member";
import { addInterest, findRace } from "@/lib/mock/mock-race";
import { dateToYmdStr } from "@/util/date-util";

const HOME_FEED_SIZE = 6;
const GOAL_STEP = 50;

// 목표 인원은 50명 단위로, 채우면 다음 50명으로 올라간다
const getGoalCount = (certificationCount: number) =>
  (Math.floor(certificationCount / GOAL_STEP) + 1) * GOAL_STEP;

const hasCertified = (memberId: number | null, raceId: number) =>
  certifications.some(c => c.memberId === memberId && c.raceId === raceId);

const findCertification = (certificationId: number) => {
  const certification = certifications.find(c => c.id === certificationId);
  if (!certification) throw mockNotFound("인증을 찾을 수 없습니다.");
  return certification;
};

const toCertification = (
  row: (typeof certifications)[number],
  viewerId: number | null,
): Certification => {
  const race = findRace(row.raceId);
  return {
    id: row.id,
    raceId: row.raceId,
    raceShortName: race.shortName,
    missionDistanceKm: race.missionDistanceKm,
    memberId: row.memberId,
    memberName: findMemberName(row.memberId),
    imageUrl: row.imageUrl,
    template: row.template,
    runDate: dateToYmdStr(new Date(row.createdAt)),
    distanceKm: row.distanceKm,
    durationSeconds: row.durationSeconds,
    reactions: row.reactions
      .map(r => ({
        emoji: r.emoji,
        count: r.othersCount + r.memberIds.length,
        reactedByMe: viewerId !== null && r.memberIds.includes(viewerId),
      }))
      .filter(r => r.count > 0),
    mine: row.memberId === viewerId,
    createdAt: row.createdAt,
  };
};

const latestFirst = (a: { createdAt: string }, b: { createdAt: string }) =>
  b.createdAt.localeCompare(a.createdAt);

const getActiveChallengeRaceIds = (memberId: number) =>
  races
    .filter(r => !isRaceEnded(r.startAt) && hasCertified(memberId, r.id))
    .map(r => r.id);

export const ChallengeMock = {
  getChallenge: (raceId: number): ChallengeSummary => {
    const race = findRace(raceId);
    return {
      raceId,
      missionDistanceKm: race.missionDistanceKm,
      certificationCount: race.certificationCount,
      goalCount: getGoalCount(race.certificationCount),
      certifiedByMe: hasCertified(findLoggedInMemberId(), raceId),
    };
  },

  getCertifications: (
    raceId: number,
    { page, size }: CertificationSearchParams,
  ): PageResponse<Certification> => {
    findRace(raceId);
    const viewerId = findLoggedInMemberId();
    const rows = certifications
      .filter(c => c.raceId === raceId)
      .sort(latestFirst)
      .map(c => toCertification(c, viewerId));
    return toPage(rows, page, size);
  },

  getHomeFeed: (): HomeCertificationFeed => {
    const viewerId = findLoggedInMemberId();
    const challengeRaceIds =
      viewerId === null ? [] : getActiveChallengeRaceIds(viewerId);
    const personalized = challengeRaceIds.length > 0;
    const recommended = [...races]
      .filter(r => !isRaceEnded(r.startAt))
      .sort((a, b) => a.recommendRank - b.recommendRank)[0];
    const raceIds = personalized ? challengeRaceIds : [recommended.id];

    return {
      personalized,
      recommendedRaceShortName: personalized ? null : recommended.shortName,
      certifications: certifications
        .filter(c => raceIds.includes(c.raceId) && c.memberId !== viewerId)
        .sort(latestFirst)
        .slice(0, HOME_FEED_SIZE)
        .map(c => toCertification(c, viewerId)),
    };
  },

  getMyChallengeRaces: (): MyChallengeRace[] =>
    getActiveChallengeRaceIds(requireLoggedInMemberId())
      .map(findRace)
      .sort((a, b) => a.startAt.localeCompare(b.startAt))
      .map(race => ({
        raceId: race.id,
        shortName: race.shortName,
        startAt: race.startAt,
        missionDistanceKm: race.missionDistanceKm,
        certificationCount: race.certificationCount,
      })),

  getCertifiableRaces: (): CertifiableRace[] => {
    const memberId = requireLoggedInMemberId();
    return races
      .filter(r => !isRaceEnded(r.startAt))
      .sort((a, b) => a.startAt.localeCompare(b.startAt))
      .map(race => ({
        raceId: race.id,
        name: race.name,
        shortName: race.shortName,
        startAt: race.startAt,
        missionDistanceKm: race.missionDistanceKm,
        certifiedByMe: hasCertified(memberId, race.id),
      }));
  },

  // 챌린지당 1회. 인증하면 그 대회가 관심 이벤트에도 담긴다.
  createCertification: (
    raceId: number,
    request: CertificationRequest,
  ): CreateCertificationResponse => {
    const memberId = requireLoggedInMemberId();
    const race = findRace(raceId);
    if (isRaceEnded(race.startAt)) {
      throw mockBadRequest("대회가 끝나 새 러닝 인증은 받지 않아요.");
    }
    if (hasCertified(memberId, raceId)) {
      throw new MockApiError(
        StatusCodes.CONFLICT,
        "E005",
        "이 챌린지는 이미 인증했어요.",
      );
    }

    const id = nextId(certifications);
    certifications.push({
      id,
      raceId,
      memberId,
      imageUrl: request.image ? URL.createObjectURL(request.image) : null,
      template: request.template,
      distanceKm: request.distanceKm,
      durationSeconds: request.durationSeconds,
      createdAt: new Date().toISOString(),
      reactions: [],
    });
    race.certificationCount += 1;
    addInterest(memberId, raceId);
    return { certificationId: id, certificationOrder: race.certificationCount };
  },

  addReaction: (certificationId: number, emoji: CheerEmoji) => {
    const memberId = requireLoggedInMemberId();
    const certification = findCertification(certificationId);
    const reaction = certification.reactions.find(r => r.emoji === emoji);
    if (!reaction) {
      certification.reactions.push({
        emoji,
        othersCount: 0,
        memberIds: [memberId],
      });
    } else if (!reaction.memberIds.includes(memberId)) {
      reaction.memberIds.push(memberId);
    }
  },

  removeReaction: (certificationId: number, emoji: CheerEmoji) => {
    const memberId = requireLoggedInMemberId();
    const reaction = findCertification(certificationId).reactions.find(
      r => r.emoji === emoji,
    );
    if (reaction) {
      reaction.memberIds = reaction.memberIds.filter(id => id !== memberId);
    }
  },
};
