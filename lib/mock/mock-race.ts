import {
  certifications,
  interests,
  leaves,
  MockRace,
  races,
} from "@/lib/mock/mock-db";

const PLACEHOLDER_MISSION_DISTANCE_KM = 5;
const PLACEHOLDER_START_IN_DAYS = 30;

// 챌린지 정보만 채운 빈 대회. 이름 · 일정 같은 대회 정보는 화면이 clrew-api 응답으로 보여준다
const createPlaceholderRace = (raceId: number): MockRace => {
  const startAt = new Date();
  startAt.setDate(startAt.getDate() + PLACEHOLDER_START_IN_DAYS);
  return {
    id: raceId,
    communityId: raceId,
    name: `대회 ${raceId}`,
    shortName: `대회 ${raceId}`,
    startAt: startAt.toISOString(),
    location: "",
    region: "SEOUL",
    registrationStatus: "OPEN",
    imageUrl: "",
    interestCount: 0,
    certificationCount: 0,
    introduction: "",
    distances: [],
    registrationEndAt: null,
    registrationUrl: null,
    missionDistanceKm: PLACEHOLDER_MISSION_DISTANCE_KM,
    recommendRank: Number.MAX_SAFE_INTEGER,
  };
};

// 대회 API 는 모두 clrew-api 에 연동됐다. 여기는 아직 mock 인 챌린지 mock 이 쓰는 헬퍼만 남긴다.
// 데모용: clrew-api 에서 가져온 대회 id 는 mock 대회 표(1~9)에 없을 수 있어서, 처음 보는 id 는
// 인증 0건 · 5km 미션인 빈 챌린지 대회로 만들어 표에 넣는다 (함께 달려요가 "대회를 찾을 수 없음"으로 깨지지 않게)
export const findRace = (raceId: number) => {
  const race = races.find(r => r.id === raceId);
  if (race) return race;
  const placeholder = createPlaceholderRace(raceId);
  races.push(placeholder);
  return placeholder;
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
