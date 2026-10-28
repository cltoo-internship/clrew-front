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
import { certifications, interests, races } from "@/lib/mock/mock-db";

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

export const addInterest = (memberId: number, raceId: number) => {
  if (isInterested(memberId, raceId)) return;
  interests.push({ memberId, raceId });
  findRace(raceId).interestCount += 1;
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
    return {
      ...race,
      interestedByMe: isInterested(findLoggedInMemberId(), raceId),
    };
  },

  addInterest: (raceId: number) => {
    addInterest(requireLoggedInMemberId(), raceId);
  },

  removeInterest: (raceId: number) => {
    const memberId = requireLoggedInMemberId();
    const index = interests.findIndex(
      i => i.memberId === memberId && i.raceId === raceId,
    );
    if (index < 0) return;
    interests.splice(index, 1);
    findRace(raceId).interestCount -= 1;
  },

  // 챌린지에 참여한(인증한) 대회는 홈에서 챌린지 쪽에만 보이므로 뺀다
  getMyInterestRaces: (): MyInterestRace[] => {
    const memberId = requireLoggedInMemberId();
    const certifiedRaceIds = new Set(
      certifications.filter(c => c.memberId === memberId).map(c => c.raceId),
    );
    return interests
      .filter(i => i.memberId === memberId && !certifiedRaceIds.has(i.raceId))
      .map(i => findRace(i.raceId))
      .filter(race => !isRaceEnded(race.startAt))
      .sort((a, b) => a.startAt.localeCompare(b.startAt))
      .map(race => ({
        raceId: race.id,
        shortName: race.shortName,
        startAt: race.startAt,
        interestCount: race.interestCount,
      }));
  },
};
