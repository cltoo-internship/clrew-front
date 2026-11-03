import {
  CertificationTemplate,
  CheerEmoji,
  CheerEmojiTypes,
} from "@/core/challenge/enums";
import { CertificationCardDesign } from "@/core/challenge/types";
import { RaceRegion, RaceRegistrationStatus } from "@/core/race/enums";
import { MOCK_ME_ID } from "@/lib/mock/mock-member";

/*
 * mock 서버의 테이블. 핸들러(mock-race / mock-community / mock-challenge)는 여기만 읽고 쓴다.
 * 날짜는 실제 대회 일정, 인원·글·인증은 샘플이다. MBN 서울마라톤은 목표(50명)를 막 채운 상태다.
 */
const MINUTE_MS = 60 * 1000;
const DAY_MINUTES = 60 * 24;

const minutesAgo = (minutes: number) =>
  new Date(Date.now() - minutes * MINUTE_MS).toISOString();

const mockImage = (name: string) => `/images/mock/${name}.jpg`;

// 챌린지·커뮤니티·관심 대회 mock 이 읽는 대회 행. 실제 대회 API 응답 타입은 core/race/types.ts 에 있다
type MockRace = {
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

const POST_CATEGORY_NAMES = ["대회 정보", "준비·교통", "잡담", "후기"];
const REVIEW_CATEGORY_INDEX = 3;

export const postCategories = races.flatMap(race =>
  POST_CATEGORY_NAMES.map((name, index) => ({
    id: race.communityId * 10 + index + 1,
    communityId: race.communityId,
    name,
    afterRaceOnly: index === REVIEW_CATEGORY_INDEX,
  })),
);

const categoryId = (communityId: number, name: string) =>
  postCategories.find(c => c.communityId === communityId && c.name === name)!
    .id;

type MockPost = {
  id: number;
  communityId: number;
  communityPostCategoryId: number | null;
  memberId: number;
  title: string;
  content: string;
  viewCount: number;
  imageUrls: string[];
  createdAt: string;
  updatedAt: string | null;
};

const post = (
  id: number,
  communityId: number,
  category: string,
  memberId: number,
  title: string,
  content: string,
  viewCount: number,
  minutes: number,
  images: string[] = [],
): MockPost => ({
  id,
  communityId,
  communityPostCategoryId: categoryId(communityId, category),
  memberId,
  title,
  content,
  viewCount,
  imageUrls: images.map(mockImage),
  createdAt: minutesAgo(minutes),
  updatedAt: null,
});

export const posts: MockPost[] = [
  post(
    1,
    103,
    "준비·교통",
    2,
    "광화문 출발이면 몇 시 지하철 타야 할까요?",
    "경기 남부에서 가요. 물품 보관까지 하려면 몇 시까지 도착하는 게 좋을지, 첫차 시간 맞춰 가신 분들 경험 궁금해요.",
    96,
    12,
  ),
  post(
    2,
    103,
    "대회 정보",
    3,
    "하프 컷오프 시간 공지 어디서 보나요?",
    "참가 안내 메일에는 없어서요. 하프 제한 시간 아시는 분 계세요?",
    71,
    60,
  ),
  post(
    3,
    103,
    "잡담",
    4,
    "다들 이번 주 몇 km 뛰셨어요? 저는 아직 0…",
    "대회 3주 남았는데 이번 주는 야근 때문에 한 번도 못 뛰었어요.",
    154,
    120,
  ),
  post(
    4,
    103,
    "준비·교통",
    5,
    "대회 3주 전, 장거리 몇 km까지 뛰세요?",
    "하프 처음 나가는데 마지막 장거리를 몇 km로 잡을지 고민이에요.",
    203,
    180,
  ),
  post(
    5,
    103,
    "대회 정보",
    6,
    "배번·기념품 택배 받으신 분 있나요?",
    "아직 발송 문자가 안 와서 궁금해요.",
    158,
    DAY_MINUTES + 60,
  ),
  post(
    6,
    103,
    "잡담",
    2,
    "광화문 근처 대회 끝나고 갈 만한 국밥집",
    "끝나고 따뜻한 국밥 한 그릇 하려고요. 추천 부탁드려요!",
    120,
    DAY_MINUTES + 120,
  ),
  post(
    7,
    101,
    "후기",
    7,
    "첫 풀코스 완주 후기 · 30km 이후가 진짜였어요",
    "25km까지는 계획한 페이스였는데 30km 이후 다리가 무거워졌어요. 그래도 완주!",
    412,
    DAY_MINUTES,
    ["finish-zone", "cherry-path"],
  ),
  post(
    8,
    101,
    "후기",
    2,
    "공지천교 물품 보관·셔틀 이용 후기",
    "물품 보관은 7시 반 전에 가면 줄이 짧았어요. 셔틀은 춘천역 앞에서 탔어요.",
    187,
    DAY_MINUTES * 2,
    ["group-street"],
  ),
  post(
    9,
    101,
    "대회 정보",
    3,
    "의암호 오르막 두 곳 미리 뛰어 본 분 계세요?",
    "코스 고도표 보니 중반에 오르막이 있던데 체감이 어떤지 궁금해요.",
    260,
    DAY_MINUTES * 8,
  ),
  post(
    10,
    101,
    "준비·교통",
    5,
    "춘천역에서 출발 지점까지 걸어가도 될까요",
    "택시 잡기 힘들다는 얘기가 있어서요.",
    230,
    DAY_MINUTES * 10,
  ),
  post(
    11,
    107,
    "준비·교통",
    9,
    "여의도 주차 가능한가요?",
    "가족이랑 같이 가서 차를 가져가려고 해요.",
    42,
    90,
  ),
  post(
    12,
    107,
    "잡담",
    10,
    "첫 5km 대회 나가요! 긴장되네요",
    "목표는 30분 안쪽이에요. 같이 뛰는 분들 화이팅!",
    58,
    DAY_MINUTES + 30,
  ),
];

type MockComment = {
  id: number;
  postId: number;
  memberId: number;
  content: string;
  createdAt: string;
};

export const comments: MockComment[] = [
  {
    id: 1,
    postId: 1,
    memberId: 5,
    content:
      "작년에 같은 데서 출발했는데 7시 전에 도착하니까 물품 보관 줄이 짧았어요.",
    createdAt: minutesAgo(8),
  },
  {
    id: 2,
    postId: 1,
    memberId: 4,
    content:
      "1호선 타면 시청역에서 걸어가는 게 더 빨랐어요. 광화문역은 출구가 엄청 붐벼요.",
    createdAt: minutesAgo(5),
  },
  {
    id: 3,
    postId: 1,
    memberId: MOCK_ME_ID,
    content: "저도 경기 남부라 궁금했어요. 정보 감사합니다!",
    createdAt: minutesAgo(0),
  },
  {
    id: 4,
    postId: 3,
    memberId: 2,
    content: "저도 이번 주 5km 한 번이 전부예요 ㅎㅎ",
    createdAt: minutesAgo(100),
  },
  {
    id: 5,
    postId: 3,
    memberId: 3,
    content: "주말에 몰아서 뛰어요!",
    createdAt: minutesAgo(80),
  },
  {
    id: 6,
    postId: 7,
    memberId: 5,
    content: "완주 축하드려요! 30km 벽 정말 공감해요.",
    createdAt: minutesAgo(DAY_MINUTES - 60),
  },
  {
    id: 7,
    postId: 7,
    memberId: 6,
    content: "후기 덕분에 내년에 도전해 볼 용기가 생겼어요.",
    createdAt: minutesAgo(DAY_MINUTES - 120),
  },
];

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
];

export const nextId = (rows: { id: number }[]) =>
  Math.max(0, ...rows.map(row => row.id)) + 1;
