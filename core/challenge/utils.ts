import {
  CertificationTemplate,
  CertificationTemplateTypes,
  CheerEmoji,
} from "@/core/challenge/enums";
import {
  CardFigures,
  CertifiableWeek,
  Certification,
  CertificationCardData,
  CertificationCardDesign,
  CertificationCardDraft,
  CertificationFormValues,
  CertificationReaction,
  CertificationRequest,
  CertificationResultView,
  CertifyButtonState,
  ChallengePhase,
  ChallengeSummary,
  ChallengeWeek,
  CurrentWeekCertifyState,
  HomeCertifyButtonState,
  MyChallengeRace,
  RecordWheelValue,
} from "@/core/challenge/types";
import { dateToYmdStr, pad2 } from "@/util/date-util";

// "00:28:51" | "01:08:40" → 초. 시:분:초가 다 채워지지 않았거나 분·초가 59를 넘으면 null
export const parseDuration = (value: string): number | null => {
  if (!/^\d{2}:\d{2}:\d{2}$/.test(value)) return null;
  const [hours, minutes, seconds] = value.split(":").map(Number);
  if (minutes > 59 || seconds > 59) return null;
  const totalSeconds = hours * 3600 + minutes * 60 + seconds;
  return totalSeconds > 0 ? totalSeconds : null;
};

// 시 · 분 · 초 휠 → "00:28:51". 하나도 고르지 않았으면 "" 이고, 일부만 골랐으면 고르지 않은 칸은 0 으로 센다
export const joinDurationWheelValues = (values: RecordWheelValue[]) =>
  values.every(value => value === null)
    ? ""
    : values.map(value => pad2(value ?? 0)).join(":");

// "00:28:51" → [0, 28, 51]. 비어 있으면 세 칸 모두 고르지 않은 상태다
export const splitDurationWheelValues = (
  duration: string,
): RecordWheelValue[] =>
  duration ? duration.split(":").map(Number) : [null, null, null];

// km 정수 · 소수 둘째 자리 휠 → "5.20"
export const joinDistanceWheelValues = ([
  integer,
  fraction,
]: RecordWheelValue[]) =>
  integer === null && fraction === null
    ? ""
    : `${integer ?? 0}.${pad2(fraction ?? 0)}`;

// "5.20" → [5, 20], "5.2" → [5, 20]
export const splitDistanceWheelValues = (
  distanceKm: string,
): RecordWheelValue[] => {
  if (!distanceKm) return [null, null];
  const [integer, fraction = ""] = distanceKm.split(".");
  return [Number(integer), Number(fraction.padEnd(2, "0").slice(0, 2))];
};

// 1788 → "29:48", 4120 → "1:08:40"
export const formatDuration = (totalSeconds: number) => {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return hours > 0
    ? `${hours}:${pad2(minutes)}:${pad2(seconds)}`
    : `${minutes}:${pad2(seconds)}`;
};

// 평균 페이스(1km 당). 5.2km, 1788초 → `5'44"`
export const formatPace = (distanceKm: number, durationSeconds: number) => {
  if (!(distanceKm > 0) || !(durationSeconds > 0)) return "";
  const secondsPerKm = Math.round(durationSeconds / distanceKm);
  return `${Math.floor(secondsPerKm / 60)}'${pad2(secondsPerKm % 60)}"`;
};

export const formatDistance = (distanceKm: number) => distanceKm.toFixed(2);

// 인증카드 표기. 1788 → "00:29:48", 4120 → "01:08:40"
export const formatDurationClock = (totalSeconds: number) => {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return `${pad2(hours)}:${pad2(minutes)}:${pad2(seconds)}`;
};

export const getCardFigures = ({
  distanceKm,
  durationSeconds,
  runDate,
}: Pick<
  CertificationCardData,
  "distanceKm" | "durationSeconds" | "runDate"
>): CardFigures => ({
  distance: formatDistance(distanceKm),
  clock: formatDurationClock(durationSeconds),
  pace: formatPace(distanceKm, durationSeconds),
  date: runDate.replace(/-/g, "."),
  monthDay: runDate.slice(5).replace("-", "."),
});

const WEEKDAYS_EN = [
  "SUNDAY",
  "MONDAY",
  "TUESDAY",
  "WEDNESDAY",
  "THURSDAY",
  "FRIDAY",
  "SATURDAY",
];
const WEEKDAYS_KO = ["일", "월", "화", "수", "목", "금", "토"];

// 날짜 스티커용. runDate 는 "2026-10-27" 처럼 시간이 없는 값이라 문자열로 쪼개 요일만 계산한다
export const getCardDateFigures = (runDate: string) => {
  const [year, month, day] = runDate.split("-").map(Number);
  const weekday = new Date(year, month - 1, day).getDay();
  return {
    monthDay: runDate.slice(5).replace("-", "."),
    year: String(year),
    weekdayEn: WEEKDAYS_EN[weekday],
    weekdayEnShort: WEEKDAYS_EN[weekday].slice(0, 3),
    weekdayKo: `${WEEKDAYS_KO[weekday]}요일`,
  };
};

// 거리 자릿수가 늘면 카드 안에 들어오도록 글자를 줄이는 단계. "5.20" 0, "42.20" 1, "100.00" 2, "1000.00" 3
export const getDistanceSizeStep = (distance: string) =>
  Math.min(Math.max(distance.length - 4, 0), 3);

// colorIndex 가 없거나 템플릿의 색 범위를 벗어나면 0번 색으로 그린다
export const getCardColorIndex = (
  template: CertificationTemplate,
  colorIndex?: number,
) =>
  Number.isInteger(colorIndex) &&
  colorIndex >= 0 &&
  colorIndex < CertificationTemplateTypes[template].colorCount
    ? colorIndex
    : 0;

export const findInitialWeek = (
  weeks: CertifiableWeek[],
  presetRaceId: number | null,
) =>
  weeks.find(week => week.races.some(r => r.raceId === presetRaceId)) ?? null;

// 오늘 이미 인증했거나 이번 주 목표를 채운 대회는 고를 수 없다
export const getSelectableRaceIds = ({ races }: CertifiableWeek) =>
  races
    .filter(r => !r.certifiedTodayByMe && !r.weekAchievedByMe)
    .map(r => r.raceId);

// 사진 카드는 기록과 스티커를, 템플릿은 색만 보낸다. 사진을 골랐다가 템플릿으로 바꿔도 사진은 보내지 않는다
export const toCertificationPayload = (
  { template, colorIndex, record, stickers }: CertificationCardDraft,
  image: File | null,
): { card: CertificationCardDesign; image: File | null } =>
  template === "PHOTO"
    ? { card: { template, colorIndex: null, record, stickers }, image }
    : {
        card: { template, colorIndex, record: null, stickers: [] },
        image: null,
      };

const MAX_CARD_IMAGE_BYTES = 10 * 1024 * 1024;

export const validateCardImage = (
  file: File,
): "OK" | "NOT_IMAGE" | "TOO_LARGE" => {
  if (!file.type.startsWith("image/")) return "NOT_IMAGE";
  return file.size > MAX_CARD_IMAGE_BYTES ? "TOO_LARGE" : "OK";
};

// 마감 일시는 서버 응답(certificationClosedAt)을 기준으로 판단한다
export const isCertificationClosed = (
  certificationClosedAt: string,
  now: Date = new Date(),
) => now.getTime() > new Date(certificationClosedAt).getTime();

// startDate 는 시간이 없는 값이라 Date 로 바꾸면 UTC 자정이 된다. 오늘 날짜 문자열과 비교한다
export const getChallengePhase = (
  {
    startDate,
    certificationClosedAt,
  }: Pick<ChallengeSummary, "startDate" | "certificationClosedAt">,
  now: Date = new Date(),
): ChallengePhase => {
  if (isCertificationClosed(certificationClosedAt, now)) return "CLOSED";
  return dateToYmdStr(now) < startDate ? "BEFORE_START" : "IN_PROGRESS";
};

export const getCertifyButtonState = (
  challenge: ChallengeSummary,
  now: Date = new Date(),
): CertifyButtonState => {
  const phase = getChallengePhase(challenge, now);
  if (phase !== "IN_PROGRESS") return phase;

  const { currentWeek } = challenge;
  // 기기 날짜와 서버 날짜가 어긋나 이번 주 값이 없으면 누를 수 없는 상태로 둔다
  if (!currentWeek) return "NOT_CERTIFIABLE";
  return getCurrentWeekCertifyState(currentWeek);
};

// 성공 > 오늘 인증 > 인증 가능 > 인증 불가 순으로 고른다
export const getCurrentWeekCertifyState = ({
  weekAchievedByMe,
  certifiedTodayByMe,
  certifiableToday,
}: Pick<
  ChallengeWeek,
  "weekAchievedByMe" | "certifiedTodayByMe" | "certifiableToday"
>): CurrentWeekCertifyState => {
  if (weekAchievedByMe) return "WEEK_ACHIEVED";
  if (certifiedTodayByMe) return "CERTIFIED_TODAY";
  return certifiableToday ? "CERTIFIABLE" : "NOT_CERTIFIABLE";
};

// 입력한 기록과 오늘 날짜로 카드를 미리 보여 준다
export const toCardPreviewData = (
  {
    distanceKm,
    duration,
  }: Pick<CertificationFormValues, "distanceKm" | "duration">,
  imageUrl: string | null,
  now = new Date(),
): Omit<CertificationCardData, "card"> => ({
  imageUrl,
  runDate: dateToYmdStr(now),
  distanceKm: Number(distanceKm) || 0,
  durationSeconds: parseDuration(duration) ?? 0,
});

export const toCertificationRequest = ({
  raceIds,
  distanceKm,
  duration,
  image,
  draft,
}: CertificationFormValues): CertificationRequest => ({
  raceIds,
  distanceKm: Number(distanceKm),
  durationSeconds: parseDuration(duration) ?? 0,
  ...toCertificationPayload(draft, image),
});

// 고른 대회가 모두 오늘 인증된 주차를 찾아 완료 화면 값으로 만든다
export const findCertifiedTodayResult = (
  weeks: CertifiableWeek[],
  raceIds: number[],
): CertificationResultView | null => {
  const week = weeks.find(({ races }) =>
    raceIds.every(raceId =>
      races.some(race => race.raceId === raceId && race.certifiedTodayByMe),
    ),
  );

  return week
    ? {
        weekNumber: week.weekNumber,
        races: week.races.filter(race => raceIds.includes(race.raceId)),
      }
    : null;
};

// 함께 달려요 대시보드 "이번 주 내 인증" 타일의 독려 문구. 0회는 참여 유도, 1번 남으면 한 번만 더, 그 외는 남은 횟수
export const getWeekCheerKey = ({
  myCertificationCount,
  requiredCount,
}: Pick<ChallengeWeek, "myCertificationCount" | "requiredCount">):
  | "notStarted"
  | "oneMore"
  | "remaining" => {
  if (myCertificationCount === 0) return "notStarted";
  return requiredCount - myCertificationCount === 1 ? "oneMore" : "remaining";
};

// 서버 성공 후 내 응원을 화면에 반영한다. 응원 인원은 회원 수라 내 첫 응원과 마지막 취소에서만 변한다
export const applyReactionToggle = (
  certification: Certification,
  emoji: CheerEmoji,
  myName: string,
): Certification => {
  const { reactions, reactorCount, firstReactorName } = certification;
  const target = reactions.find(reaction => reaction.emoji === emoji);
  const delta = target?.reactedByMe ? -1 : 1;
  const nextReactions = target
    ? reactions
        .map(reaction =>
          reaction.emoji === emoji
            ? {
                ...reaction,
                count: reaction.count + delta,
                reactedByMe: !reaction.reactedByMe,
              }
            : reaction,
        )
        .filter(reaction => reaction.count > 0)
    : [...reactions, { emoji, count: 1, reactedByMe: true }];

  const wasReactor = reactions.some(reaction => reaction.reactedByMe);
  const isReactor = nextReactions.some(reaction => reaction.reactedByMe);
  const nextReactorCount =
    reactorCount + Number(isReactor) - Number(wasReactor);
  // 최초 응원자가 취소하면 서버는 다음 응원자를 최초로 내려 주지만 지금은 알 수 없어 비운다
  const leftAsFirstReactor =
    wasReactor && !isReactor && firstReactorName === myName;

  return {
    ...certification,
    reactions: nextReactions,
    reactorCount: nextReactorCount,
    firstReactorName:
      nextReactorCount === 0 || leftAsFirstReactor
        ? undefined
        : reactorCount === 0
        ? myName
        : firstReactorName,
  };
};

// 응원을 많이 받은 순. 같은 수면 응답 순서를 유지한다
export const getTopReactions = (
  reactions: CertificationReaction[],
  limit: number,
) => [...reactions].sort((a, b) => b.count - a.count).slice(0, limit);

export const getTotalReactionCount = (reactions: CertificationReaction[]) =>
  reactions.reduce((total, { count }) => total + count, 0);

export const getHomeCertifyButtonState = (
  races: Pick<MyChallengeRace, "certifiableToday" | "certifiedTodayByMe">[],
): HomeCertifyButtonState => {
  if (races.some(race => race.certifiableToday)) return "CERTIFIABLE";
  return races.some(race => race.certifiedTodayByMe)
    ? "CERTIFIED_TODAY"
    : "NOT_CERTIFIABLE";
};

// 홈 [오늘 인증 완료] 가 여는 내 인증카드. 인증은 하루 1번이라 모든 대회가 같은 카드를 가리킨다
export const findTodayCertificationId = (
  races: Pick<MyChallengeRace, "todayCertificationId">[],
) => races.find(race => race.todayCertificationId)?.todayCertificationId;
