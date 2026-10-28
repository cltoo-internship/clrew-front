import { RaceDetail } from "@/core/race/types";
import { getSafeDayDifference } from "@/util/date-util";

export const getDaysUntilRace = (startAt: string, today: Date = new Date()) =>
  getSafeDayDifference(today, startAt);

export const isRaceEnded = (startAt: string, today: Date = new Date()) =>
  getDaysUntilRace(startAt, today) < 0;

export const isRegistrationOpen = (
  race: Pick<RaceDetail, "registrationStatus">,
) =>
  race.registrationStatus === "OPEN" ||
  race.registrationStatus === "CLOSING_SOON";
