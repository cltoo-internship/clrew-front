import { RaceDetail } from "@/core/race/types";
import { addDays, getSafeDayDifference } from "@/util/date-util";

export const getDaysUntilRace = (startAt: string, today: Date = new Date()) =>
  getSafeDayDifference(today, startAt);

export const isRaceEnded = (startAt: string, today: Date = new Date()) =>
  getDaysUntilRace(startAt, today) < 0;

// 후기는 대회 당일 00시부터 쓸 수 있다
export const isReviewOpen = (startAt: string, today: Date = new Date()) =>
  getDaysUntilRace(startAt, today) <= 0;

// 러닝 인증과 인원 집계는 대회 전날 23:59 에 마감된다
export const isCertificationClosed = (
  startAt: string,
  today: Date = new Date(),
) => getDaysUntilRace(startAt, today) <= 0;

export const getCertificationDeadline = (startAt: string) =>
  addDays(new Date(startAt), -1);

export const isRegistrationOpen = (
  race: Pick<RaceDetail, "registrationStatus">,
) =>
  race.registrationStatus === "OPEN" ||
  race.registrationStatus === "CLOSING_SOON";
