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
  MyChallengeHistoryRace,
  MyChallengeRace,
  MyChallengeRecord,
  MyChallengeWeek,
} from "@/core/challenge/legacy-types";
import { CHALLENGE_WEEK_COUNT } from "@/core/challenge/types";
import {
  getChallengeWeek,
  isCertificationClosed,
} from "@/core/challenge/utils";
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
import {
  addInterest,
  findRace,
  hasCertified,
  isChallengeParticipant,
  isJoined,
} from "@/lib/mock/mock-race";
import { dateToYmdStr } from "@/util/date-util";

const HOME_FEED_SIZE = 6;
const WEEKLY_GOAL_COUNT = 3;
const RACE_DAY_GOAL_COUNT = 1;

const WEEK_MISSION_TITLES = [
  "나의 러닝 목표 설정하기",
  "나만의 페이스 찾아보기",
  "새로운 러닝 코스 달려보기",
  "지난 러닝 기록과 비교해 보기",
  "평소보다 긴 거리 도전하기",
  "대회 당일 장비로 달려보기",
  "컨디션 조절하며 달리기",
  "대회에서 나의 목표 달성하기",
];

type CertificationRow = (typeof certifications)[number];

// 서버 ChallengeSchedule.findCertificationClosedAt 과 같은 값: 대회 당일 23:59
const getCertificationClosedAt = (startAt: string) =>
  `${dateToYmdStr(new Date(startAt))}T23:59:00`;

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

const getWeekGoalCount = (week: number) =>
  week === CHALLENGE_WEEK_COUNT ? RACE_DAY_GOAL_COUNT : WEEKLY_GOAL_COUNT;

// 커리큘럼 기간 전에 한 인증은 1주차로 센다
const getCertificationWeek = (row: CertificationRow, startAt: string) =>
  getChallengeWeek(startAt, new Date(row.createdAt)) ?? 1;

const findMyRaceCertifications = (memberId: number, raceId: number) =>
  certifications
    .filter(c => c.memberId === memberId && c.raceIds.includes(raceId))
    .sort(latestFirst);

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
      certificationClosedAt: getCertificationClosedAt(race.startAt),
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

  getMyChallengeHistory: (): MyChallengeHistoryRace[] => {
    const memberId = requireLoggedInMemberId();
    return races
      .map(race => ({
        raceId: race.id,
        name: race.name,
        startAt: race.startAt,
        myCertificationCount: findMyRaceCertifications(memberId, race.id)
          .length,
      }))
      .filter(race => race.myCertificationCount > 0);
  },

  getMyChallengeRecord: (raceId: number): MyChallengeRecord => {
    const memberId = requireLoggedInMemberId();
    const viewerCertifications = findMyRaceCertifications(memberId, raceId);
    if (viewerCertifications.length === 0) {
      throw mockNotFound("인증 기록을 찾을 수 없습니다.");
    }
    const race = findRace(raceId);
    const byWeek = new Map<number, CertificationRow[]>();
    viewerCertifications.forEach(row => {
      const week = getCertificationWeek(row, race.startAt);
      byWeek.set(week, [...(byWeek.get(week) ?? []), row]);
    });
    const weeks: MyChallengeWeek[] = [...byWeek.entries()]
      .sort(([a], [b]) => b - a)
      .map(([week, rows]) => ({
        week,
        missionTitle: WEEK_MISSION_TITLES[week - 1],
        goalCount: getWeekGoalCount(week),
        certifications: rows.map(row => {
          const {
            id,
            imageUrl,
            card,
            runDate,
            distanceKm,
            durationSeconds,
            reactions,
          } = toCertification(row, memberId, raceId);
          return {
            id,
            imageUrl,
            card,
            runDate,
            distanceKm,
            durationSeconds,
            reactions,
          };
        }),
      }));

    return {
      raceId,
      name: race.name,
      shortName: race.shortName,
      startAt: race.startAt,
      missionDistanceKm: race.missionDistanceKm,
      joinedWeek: Math.min(...byWeek.keys()),
      currentWeek: isRaceEnded(race.startAt)
        ? null
        : getChallengeWeek(race.startAt),
      certificationCount: viewerCertifications.length,
      totalDistanceKm: viewerCertifications.reduce(
        (sum, row) => sum + row.distanceKm,
        0,
      ),
      achievedWeeks: weeks
        .filter(w => w.certifications.length >= w.goalCount)
        .map(w => w.week),
      weeks,
    };
  },

  getCertifiableRaces: ({
    includeRaceId,
  }: CertifiableRaceSearchParams): CertifiableRace[] => {
    const memberId = requireLoggedInMemberId();
    return races
      .filter(r => !isCertificationClosed(getCertificationClosedAt(r.startAt)))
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
    if (
      targetRaces.some(r =>
        isCertificationClosed(getCertificationClosedAt(r.startAt)),
      )
    ) {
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
