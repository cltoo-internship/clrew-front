import { CheerEmoji, CheerEmojiTypes } from "@/core/challenge/enums";
import { CertificationTemplate } from "@/core/challenge/legacy-enums";
import { CertificationCardDesign } from "@/core/challenge/legacy-types";
import { RaceRegion, RaceRegistrationStatus } from "@/core/race/enums";
import { MOCK_ME_ID } from "@/lib/mock/mock-member";

/*
 * mock 서버의 테이블. 핸들러(mock-race / mock-challenge)는 여기만 읽고 쓴다.
 * 날짜는 실제 대회 일정, 인원·인증은 샘플이다. MBN 서울마라톤은 목표(50명)를 막 채운 상태다.
 */
const MINUTE_MS = 60 * 1000;
const DAY_MINUTES = 60 * 24;

const minutesAgo = (minutes: number) =>
  new Date(Date.now() - minutes * MINUTE_MS).toISOString();

const mockImage = (name: string) => `/images/mock/${name}.jpg`;

// 챌린지·커뮤니티·관심 대회 mock 이 읽는 대회 행. 실제 대회 API 응답 타입은 core/race/types.ts 에 있다
export type MockRace = {
  id: number;
  communityId: number;
  name: string;
  shortName: string;
  startAt: string;
  location: string;
  region: RaceRegion;
  registrationStatus: RaceRegistrationStatus;
  imageUrl: string;
  interestCount: number;
  certificationCount: number;
  introduction: string;
  distances: string[];
  registrationEndAt: string | null;
  registrationUrl: string | null;
  missionDistanceKm: number;
  recommendRank: number;
};

export const races: MockRace[] = [
  {
    id: 1,
    communityId: 101,
    name: "2026 춘천마라톤",
    shortName: "춘천마라톤",
    startAt: "2026-10-25T09:00:00",
    location: "공지천교",
    region: "GANGWON",
    distances: ["풀", "10km"],
    registrationStatus: "FINISHED",
    registrationEndAt: null,
    registrationUrl: null,
    imageUrl: mockImage("finish-zone"),
    introduction:
      "의암호를 한 바퀴 도는 가을 마라톤. 풀코스 입문 대회로 많이 나가요.",
    missionDistanceKm: 10,
    interestCount: 233,
    certificationCount: 148,
    recommendRank: 9,
  },
  {
    id: 2,
    communityId: 102,
    name: "2026 JTBC 서울마라톤",
    shortName: "JTBC 서울마라톤",
    startAt: "2026-11-01T08:00:00",
    location: "상암 월드컵공원 평화광장",
    region: "SEOUL",
    distances: ["풀", "10km"],
    registrationStatus: "CLOSED",
    registrationEndAt: null,
    registrationUrl: null,
    imageUrl: mockImage("race-legs"),
    introduction: "상암에서 출발해 서울 도심을 지나는 가을 메이저 대회.",
    missionDistanceKm: 5,
    interestCount: 412,
    certificationCount: 287,
    recommendRank: 2,
  },
  {
    id: 3,
    communityId: 103,
    name: "2026 MBN 서울마라톤",
    shortName: "MBN 서울마라톤",
    startAt: "2026-11-15T08:00:00",
    location: "광화문광장",
    region: "SEOUL",
    distances: ["10km", "하프"],
    registrationStatus: "CLOSED",
    registrationEndAt: null,
    registrationUrl: null,
    imageUrl: mockImage("finisher"),
    introduction:
      "광화문광장에서 출발하는 10km·하프 대회. 도심 코스라 첫 하프로도 많이 골라요.",
    missionDistanceKm: 5,
    interestCount: 86,
    certificationCount: 50,
    recommendRank: 3,
  },
  {
    id: 4,
    communityId: 104,
    name: "2026 가민 런 코리아",
    shortName: "가민 런 코리아",
    startAt: "2026-11-15T08:00:00",
    location: "고양종합운동장",
    region: "GYEONGGI",
    distances: ["10km", "하프"],
    registrationStatus: "CLOSED",
    registrationEndAt: null,
    registrationUrl: null,
    imageUrl: mockImage("group-street"),
    introduction: "고양종합운동장을 출발해 호수공원 주변을 달려요.",
    missionDistanceKm: 5,
    interestCount: 57,
    certificationCount: 19,
    recommendRank: 6,
  },
  {
    id: 5,
    communityId: 105,
    name: "2026 아식스 서울신문 고프리런",
    shortName: "고프리런",
    startAt: "2026-11-21T08:30:00",
    location: "여의도공원 문화의마당",
    region: "SEOUL",
    distances: ["10km", "하프"],
    registrationStatus: "CLOSED",
    registrationEndAt: null,
    registrationUrl: null,
    imageUrl: mockImage("crew-track"),
    introduction: "여의도공원에서 한강변으로 나가는 대회.",
    missionDistanceKm: 5,
    interestCount: 64,
    certificationCount: 23,
    recommendRank: 5,
  },
  {
    id: 6,
    communityId: 106,
    name: "2026 인천마라톤",
    shortName: "인천마라톤",
    startAt: "2026-11-22T08:00:00",
    location: "인천아시아드주경기장",
    region: "INCHEON",
    distances: ["풀", "10km", "5km"],
    registrationStatus: "CLOSED",
    registrationEndAt: null,
    registrationUrl: null,
    imageUrl: mockImage("night-crew"),
    introduction: "인천아시아드주경기장을 출발하는 인천 대표 마라톤.",
    missionDistanceKm: 5,
    interestCount: 9,
    certificationCount: 0,
    recommendRank: 7,
  },
  {
    id: 7,
    communityId: 107,
    name: "제23회 한강시민마라톤대회",
    shortName: "한강시민마라톤",
    startAt: "2026-12-05T08:00:00",
    location: "여의도한강공원 물빛무대 앞 광장",
    region: "SEOUL",
    distances: ["5km", "10km", "하프"],
    registrationStatus: "CLOSING_SOON",
    registrationEndAt: "2026-10-28T12:00:00",
    registrationUrl: "https://example.com/races/hangang/apply",
    imageUrl: mockImage("race-feet"),
    introduction:
      "여의도 한강공원을 달리는 서울 시민 마라톤. 5km부터 하프까지 첫 대회로도 많이 나가요.",
    missionDistanceKm: 10,
    interestCount: 86,
    certificationCount: 32,
    recommendRank: 1,
  },
  {
    id: 8,
    communityId: 108,
    name: "2027 대구마라톤",
    shortName: "대구마라톤",
    startAt: "2027-02-28T08:00:00",
    location: "대구스타디움",
    region: "DAEGU",
    distances: ["풀", "10km"],
    registrationStatus: "OPEN",
    registrationEndAt: "2027-01-31T18:00:00",
    registrationUrl: "https://example.com/races/daegu/apply",
    imageUrl: mockImage("path-runner"),
    introduction: "대구 도심을 달리는 봄 시즌 첫 메이저.",
    missionDistanceKm: 10,
    interestCount: 23,
    certificationCount: 6,
    recommendRank: 4,
  },
  {
    id: 9,
    communityId: 109,
    name: "2027 서울마라톤 (제97회 동아마라톤)",
    shortName: "서울마라톤",
    startAt: "2027-03-21T08:00:00",
    location: "광화문광장",
    region: "SEOUL",
    distances: ["풀", "10km"],
    registrationStatus: "UPCOMING",
    registrationEndAt: null,
    registrationUrl: null,
    imageUrl: mockImage("seoul-aerial"),
    introduction: "광화문에서 출발하는 봄 시즌 메이저 대회.",
    missionDistanceKm: 10,
    interestCount: 140,
    certificationCount: 52,
    recommendRank: 8,
  },
];

// 인증하면 관심 이벤트에도 자동으로 담긴다 (정책). 그래서 인증한 1·4·5 도 들어 있다.
export const interests: { memberId: number; raceId: number }[] = [
  1, 2, 3, 4, 5, 7,
].map(raceId => ({ memberId: MOCK_ME_ID, raceId }));

// '대회에서 나가기' 한 대회. 다시 관심 등록하거나 인증하면 지운다
export const leaves: { memberId: number; raceId: number }[] = [];

type MockCertification = {
  id: number;
  raceIds: number[];
  memberId: number;
  imageUrl: string | null;
  card: CertificationCardDesign;
  distanceKm: number;
  durationSeconds: number;
  createdAt: string;
  // 다른 회원의 응원 수는 숫자로만 두고, 로그인 회원이 누른 응원만 memberIds 로 추적한다
  reactions: { emoji: CheerEmoji; othersCount: number; memberIds: number[] }[];
};

const cardDesign = (
  template: CertificationTemplate,
): CertificationCardDesign => ({
  template,
  ratio: "FEED",
  showRecord: true,
  showRaceName: true,
  decorations: [],
});

const certification = (
  id: number,
  raceIds: number[],
  memberId: number,
  image: string | null,
  distanceKm: number,
  durationSeconds: number,
  minutes: number,
  reactions: Partial<Record<CheerEmoji, number>>,
): MockCertification => ({
  id,
  raceIds,
  memberId,
  imageUrl: image ? mockImage(image) : null,
  card: cardDesign(image ? "PHOTO" : "NEON"),
  distanceKm,
  durationSeconds,
  createdAt: minutesAgo(minutes),
  reactions: Object.values(CheerEmojiTypes)
    .filter(({ value }) => reactions[value])
    .map(({ value }) => ({
      emoji: value,
      othersCount: reactions[value] ?? 0,
      memberIds: [],
    })),
});

export const certifications: MockCertification[] = [
  certification(1, [3], 7, "bridge-night", 5.2, 1788, 7, {
    FIRE: 12,
    CLAP: 4,
    MUSCLE: 2,
  }),
  certification(2, [3], 3, null, 5.0, 2045, 40, { PARTY: 9, THUMBS_UP: 3 }),
  certification(3, [3, 2], 2, null, 10.1, 3492, DAY_MINUTES, {
    FIRE: 21,
    CLAP: 9,
    HEART: 6,
  }),
  certification(4, [3], 5, "riverside-path", 6.1, 2200, DAY_MINUTES * 2, {
    FIRE: 17,
    CLAP: 3,
    MUSCLE: 5,
  }),
  certification(5, [3], 4, "cherry-path", 5.0, 2010, DAY_MINUTES * 3, {
    FIRE: 15,
    HEART_EYES: 3,
  }),
  certification(6, [2], 6, "jamsil-river", 10.2, 3450, 3, { FIRE: 4 }),
  certification(7, [2], 8, null, 12.0, 4120, 25, { MUSCLE: 6 }),
  certification(8, [4], MOCK_ME_ID, "waterfront", 5.4, 1862, DAY_MINUTES * 8, {
    CLAP: 3,
  }),
  certification(
    9,
    [5],
    MOCK_ME_ID,
    "path-runner",
    4.6,
    1630,
    DAY_MINUTES * 11,
    {
      FIRE: 2,
    },
  ),
  certification(10, [7], 9, "waterfront", 10.0, 3672, 10, { FIRE: 3 }),
  certification(11, [7], 10, null, 10.3, 3531, 60, { CLAP: 5 }),
  certification(12, [7], 11, "sunset-duo", 11.0, 4082, DAY_MINUTES, {
    HEART: 7,
  }),
  certification(13, [1], 7, "finish-zone", 10.5, 3600, DAY_MINUTES * 6, {
    FIRE: 9,
  }),
  certification(14, [1], MOCK_ME_ID, null, 10.0, 3730, DAY_MINUTES * 9, {
    CLAP: 4,
  }),
  // 마이 · 대회별 인증 기록이 주차별로 보이도록 가민 런 코리아에 여러 주에 걸친 내 인증을 둔다
  certification(15, [4], MOCK_ME_ID, "bridge-night", 5.2, 1788, DAY_MINUTES, {
    FIRE: 18,
    CLAP: 3,
  }),
  certification(16, [4], MOCK_ME_ID, null, 6.0, 2104, DAY_MINUTES * 2, {
    FIRE: 9,
  }),
  certification(17, [4], MOCK_ME_ID, null, 8.1, 2860, DAY_MINUTES * 4, {
    CLAP: 6,
    FIRE: 2,
  }),
  certification(
    18,
    [4],
    MOCK_ME_ID,
    "riverside-path",
    5.0,
    1755,
    DAY_MINUTES * 10,
    { MUSCLE: 4 },
  ),
];

export const nextId = (rows: { id: number }[]) =>
  Math.max(0, ...rows.map(row => row.id)) + 1;
