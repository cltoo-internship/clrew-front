import { RaceRegion } from "@/core/race/enums";
import {
  MyInterestRace,
  RaceDetail,
  RaceSearchParams,
  RaceSummary,
} from "@/core/race/types";
import { isRaceEnded } from "@/core/race/utils";
import { PageResponse } from "@/core/types";
import {
  findLoggedInMemberId,
  mockNotFound,
  requireLoggedInMemberId,
  toPage,
} from "@/lib/mock/mock-api";
import { certifications, interests, leaves, races } from "@/lib/mock/mock-db";

// 서버가 지역 이름으로도 검색해 준다고 가정한다
const REGION_NAMES: Record<RaceRegion, string> = {
  SEOUL: "서울",
  GYEONGGI: "경기",
  INCHEON: "인천",
  DAEGU: "대구",
  GANGWON: "강원",
};

export const findRace = (raceId: number) => {
  const race = races.find(r => r.id === raceId);
  if (!race) throw mockNotFound("대회를 찾을 수 없습니다.");
  return race;
};

const toSummary = (race: (typeof races)[number]): RaceSummary => ({
  id: race.id,
  name: race.name,
  shortName: race.shortName,
  startAt: race.startAt,
  location: race.location,
  region: race.region,
  registrationStatus: race.registrationStatus,
  imageUrl: race.imageUrl,
  interestCount: race.interestCount,
  certificationCount: race.certificationCount,
});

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

const removeInterest = (memberId: number, raceId: number) => {
  const index = interests.findIndex(
    i => i.memberId === memberId && i.raceId === raceId,
  );
  if (index < 0) return;
  interests.splice(index, 1);
  findRace(raceId).interestCount -= 1;
};

export const RaceMock = {
  getRaces: ({
    keyword,
    region,
    sortType = "RECOMMENDED",
    page,
    size,
  }: RaceSearchParams): PageResponse<RaceSummary> => {
    const query = keyword?.trim();
    const matched = races
      .filter(race => !isRaceEnded(race.startAt))
      .filter(race => !region || race.region === region)
      .filter(
        race =>
          !query ||
          race.name.includes(query) ||
          race.location.includes(query) ||
          REGION_NAMES[race.region].includes(query),
      )
      .sort((a, b) =>
        sortType === "RECOMMENDED"
          ? a.recommendRank - b.recommendRank
          : a.startAt.localeCompare(b.startAt),
      );
    return toPage(matched.map(toSummary), page, size);
  },

  getRace: (raceId: number): RaceDetail => {
    const { recommendRank: _recommendRank, ...race } = findRace(raceId);
    const memberId = findLoggedInMemberId();
    return {
      ...race,
      interestedByMe: isInterested(memberId, raceId),
      joinedByMe: isJoined(memberId, raceId),
    };
  },

  addInterest: (raceId: number) => {
    addInterest(requireLoggedInMemberId(), raceId);
  },

  removeInterest: (raceId: number) => {
    removeInterest(requireLoggedInMemberId(), raceId);
  },

  // 홈 참여 챌린지 · 관심 이벤트 목록에서 한 번에 뺀다. 인증 기록과 글·댓글은 그대로 둔다
  leaveRace: (raceId: number) => {
    const memberId = requireLoggedInMemberId();
    removeInterest(memberId, raceId);
    if (!hasLeft(memberId, raceId)) leaves.push({ memberId, raceId });
  },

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
