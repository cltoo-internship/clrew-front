import { StatusCodes } from "http-status-codes";

import { CheerEmoji } from "@/core/challenge/enums";
import {
  CertifiableRace,
  CertifiableRaceSearchParams,
  Certification,
  CertificationRequest,
  ChallengeResult,
  CertificationSearchParams,
  CHALLENGE_GOAL_STEP,
  ChallengeSummary,
  CreateCertificationResponse,
  HomeCertificationFeed,
  MyCertification,
  MyChallengeRace,
} from "@/core/challenge/types";
import { isCertificationClosed, isRaceEnded } from "@/core/race/utils";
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
import {
  addInterest,
  findRace,
  hasCertified,
  isChallengeParticipant,
  isJoined,
} from "@/lib/mock/mock-race";
import { dateToYmdStr } from "@/util/date-util";

const HOME_FEED_SIZE = 6;

type CertificationRow = (typeof certifications)[number];

const getGoalCount = (certificationCount: number) =>
  (Math.floor(certificationCount / CHALLENGE_GOAL_STEP) + 1) *
  CHALLENGE_GOAL_STEP;

const isSucceeded = (row: CertificationRow, raceId: number) =>
  row.distanceKm >= findRace(raceId).missionDistanceKm;

const latestFirst = (a: { createdAt: string }, b: { createdAt: string }) =>
  b.createdAt.localeCompare(a.createdAt);

const findCertification = (certificationId: number) => {
  const certification = certifications.find(c => c.id === certificationId);
  if (!certification) throw mockNotFound("인증을 찾을 수 없습니다.");
  return certification;
};

const findMyCertification = (memberId: number, raceId: number) =>
  certifications.find(
    c => c.memberId === memberId && c.raceIds.includes(raceId),
  );

const toCertification = (
  row: CertificationRow,
  viewerId: number | null,
  raceId: number,
): Certification => {
  const race = findRace(raceId);
  return {
    id: row.id,
    raceId,
    raceShortName: race.shortName,
    missionDistanceKm: race.missionDistanceKm,
    memberId: row.memberId,
    memberName: findMemberName(row.memberId),
    imageUrl: row.imageUrl,
    card: row.card,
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

const toMyCertification = (row: CertificationRow): MyCertification => ({
  id: row.id,
  imageUrl: row.imageUrl,
  card: row.card,
  runDate: dateToYmdStr(new Date(row.createdAt)),
  distanceKm: row.distanceKm,
  durationSeconds: row.durationSeconds,
  results: row.raceIds.map((raceId): ChallengeResult => {
    const race = findRace(raceId);
    return {
      raceId,
      raceName: race.name,
      raceShortName: race.shortName,
      missionDistanceKm: race.missionDistanceKm,
      succeeded: isSucceeded(row, raceId),
    };
  }),
});

// 목표를 막 채웠으면(인원이 목표 단위의 배수) 마지막으로 성공 인증한 러너를 축하한다
const getAchievedGoal = (raceId: number, certificationCount: number) => {
  if (certificationCount === 0 || certificationCount % CHALLENGE_GOAL_STEP) {
    return null;
  }
  const lastContributor = certifications
    .filter(c => c.raceIds.includes(raceId) && isSucceeded(c, raceId))
    .sort(latestFirst)[0];
  return {
    goalCount: certificationCount,
    contributorName: lastContributor
      ? findMemberName(lastContributor.memberId)
      : null,
  };
};

const getActiveChallengeRaces = (memberId: number) =>
  races.filter(
    r => !isRaceEnded(r.startAt) && isChallengeParticipant(memberId, r.id),
  );

export const ChallengeMock = {
  getChallenge: (raceId: number): ChallengeSummary => {
    const race = findRace(raceId);
    return {
      raceId,
      missionDistanceKm: race.missionDistanceKm,
      certificationCount: race.certificationCount,
      goalCount: getGoalCount(race.certificationCount),
      achievedGoal: getAchievedGoal(raceId, race.certificationCount),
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
      .filter(c => c.raceIds.includes(raceId))
      .sort(latestFirst)
      .map(c => toCertification(c, viewerId, raceId));
    return toPage(rows, page, size);
  },

  getHomeFeed: (): HomeCertificationFeed => {
    const viewerId = findLoggedInMemberId();
    const challengeRaceIds =
      viewerId === null ? [] : getActiveChallengeRaces(viewerId).map(r => r.id);
    const personalized = challengeRaceIds.length > 0;
    const recommended = [...races]
      .filter(r => !isRaceEnded(r.startAt))
      .sort((a, b) => a.recommendRank - b.recommendRank)[0];
    const raceIds = personalized ? challengeRaceIds : [recommended.id];

    return {
      personalized,
      recommendedRaceShortName: personalized ? null : recommended.shortName,
      certifications: certifications
        .filter(
          c =>
            c.memberId !== viewerId &&
            c.raceIds.some(id => raceIds.includes(id)),
        )
        .sort(latestFirst)
        .slice(0, HOME_FEED_SIZE)
        .map(c =>
          toCertification(
            c,
            viewerId,
            c.raceIds.find(id => raceIds.includes(id)) ?? c.raceIds[0],
          ),
        ),
    };
  },

  getMyChallengeRaces: (): MyChallengeRace[] =>
    getActiveChallengeRaces(requireLoggedInMemberId())
      .sort((a, b) => a.startAt.localeCompare(b.startAt))
      .map(race => ({
        raceId: race.id,
        name: race.name,
        startAt: race.startAt,
        missionDistanceKm: race.missionDistanceKm,
      })),

  getCertifiableRaces: ({
    includeRaceId,
  }: CertifiableRaceSearchParams): CertifiableRace[] => {
    const memberId = requireLoggedInMemberId();
    return races
      .filter(r => !isCertificationClosed(r.startAt))
      .filter(r => r.id === includeRaceId || isJoined(memberId, r.id))
      .sort((a, b) => a.startAt.localeCompare(b.startAt))
      .map(race => {
        const mine = findMyCertification(memberId, race.id);
        return {
          raceId: race.id,
          name: race.name,
          startAt: race.startAt,
          missionDistanceKm: race.missionDistanceKm,
          myCertification: mine
            ? {
                runDate: dateToYmdStr(new Date(mine.createdAt)),
                distanceKm: mine.distanceKm,
                succeeded: isSucceeded(mine, race.id),
              }
            : null,
        };
      });
  },

  // 같은 미션의 챌린지만 함께, 챌린지당 1회. 미션 거리를 못 채워도 저장하고 인원에는 넣지 않는다.
  createCertification: (
    request: CertificationRequest,
  ): CreateCertificationResponse => {
    const memberId = requireLoggedInMemberId();
    const targetRaces = request.raceIds.map(findRace);
    if (targetRaces.length === 0) {
      throw mockBadRequest("인증할 챌린지를 골라 주세요.");
    }
    if (new Set(targetRaces.map(r => r.missionDistanceKm)).size > 1) {
      throw mockBadRequest("목표가 같은 챌린지끼리만 함께 인증할 수 있어요.");
    }
    if (targetRaces.some(r => isCertificationClosed(r.startAt))) {
      throw mockBadRequest("인증이 마감된 챌린지가 있어요.");
    }
    if (targetRaces.some(r => hasCertified(memberId, r.id))) {
      throw new MockApiError(
        StatusCodes.CONFLICT,
        "E005",
        "이미 인증한 챌린지가 있어요.",
      );
    }

    const succeeded = request.distanceKm >= targetRaces[0].missionDistanceKm;
    const id = nextId(certifications);
    certifications.push({
      id,
      raceIds: request.raceIds,
      memberId,
      imageUrl: request.image ? URL.createObjectURL(request.image) : null,
      card: request.card,
      distanceKm: request.distanceKm,
      durationSeconds: request.durationSeconds,
      createdAt: new Date().toISOString(),
      reactions: [],
    });
    targetRaces.forEach(race => {
      if (succeeded) race.certificationCount += 1;
      addInterest(memberId, race.id);
    });
    return {
      certificationId: id,
      succeeded,
      races: targetRaces.map(r => ({ raceId: r.id, name: r.name })),
    };
  },

  getMyCertifications: (): MyCertification[] => {
    const memberId = requireLoggedInMemberId();
    return certifications
      .filter(c => c.memberId === memberId)
      .sort(latestFirst)
      .map(toMyCertification);
  },

  getMyCertification: (certificationId: number): MyCertification => {
    const row = findCertification(certificationId);
    if (row.memberId !== requireLoggedInMemberId()) {
      throw mockNotFound("인증을 찾을 수 없습니다.");
    }
    return toMyCertification(row);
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
