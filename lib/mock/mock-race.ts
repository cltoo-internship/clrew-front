import { MyInterestRace } from "@/core/race/types";
import { isRaceEnded } from "@/core/race/utils";
import { mockNotFound, requireLoggedInMemberId } from "@/lib/mock/mock-api";
import { certifications, interests, leaves, races } from "@/lib/mock/mock-db";

// 대회 목록·상세는 clrew-api 에 연동됐다. 여기는 아직 mock 인 관심 대회·챌린지 mock 이 쓰는 헬퍼만 남긴다
export const findRace = (raceId: number) => {
  const race = races.find(r => r.id === raceId);
  if (!race) throw mockNotFound("대회를 찾을 수 없습니다.");
  return race;
};

const isInterested = (memberId: number | null, raceId: number) =>
  interests.some(i => i.memberId === memberId && i.raceId === raceId);

const hasLeft = (memberId: number, raceId: number) =>
  leaves.some(l => l.memberId === memberId && l.raceId === raceId);

export const hasCertified = (memberId: number | null, raceId: number) =>
  certifications.some(
    c => c.memberId === memberId && c.raceIds.includes(raceId),
  );

export const isChallengeParticipant = (memberId: number, raceId: number) =>
  hasCertified(memberId, raceId) && !hasLeft(memberId, raceId);

export const isJoined = (memberId: number | null, raceId: number) =>
  memberId !== null &&
  (isInterested(memberId, raceId) || isChallengeParticipant(memberId, raceId));

const clearLeave = (memberId: number, raceId: number) => {
  const index = leaves.findIndex(
    l => l.memberId === memberId && l.raceId === raceId,
  );
  if (index >= 0) leaves.splice(index, 1);
};

export const addInterest = (memberId: number, raceId: number) => {
  clearLeave(memberId, raceId);
  if (isInterested(memberId, raceId)) return;
  interests.push({ memberId, raceId });
  findRace(raceId).interestCount += 1;
};

export const RaceMock = {
  // 위쪽 참여 챌린지에 보이는 대회(진행 중인 참여 챌린지)는 뺀다. 종료된 대회는 뒤에 둔다
  getMyInterestRaces: (): MyInterestRace[] => {
    const memberId = requireLoggedInMemberId();
    return interests
      .filter(i => i.memberId === memberId)
      .map(i => findRace(i.raceId))
      .filter(
        race =>
          isRaceEnded(race.startAt) ||
          !isChallengeParticipant(memberId, race.id),
      )
      .sort(
        (a, b) =>
          Number(isRaceEnded(a.startAt)) - Number(isRaceEnded(b.startAt)) ||
          a.startAt.localeCompare(b.startAt),
      )
      .map(race => ({
        raceId: race.id,
        name: race.name,
        startAt: race.startAt,
      }));
  },
};
