import { mockNotFound } from "@/lib/mock/mock-api";
import { certifications, interests, leaves, races } from "@/lib/mock/mock-db";

// 대회 API 는 모두 clrew-api 에 연동됐다. 여기는 아직 mock 인 챌린지 mock 이 쓰는 헬퍼만 남긴다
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
