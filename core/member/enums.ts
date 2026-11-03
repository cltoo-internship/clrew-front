import { EnumObject } from "@/util/enum-utils";

export const MemberRoleTypes = {
  USER: { value: "USER" },
  ADMIN: { value: "ADMIN" },
} as const satisfies EnumObject;

export type MemberRole = keyof typeof MemberRoleTypes;

export const RunningKeywordTypes = {
  FULL_MARATHON: { value: "FULL_MARATHON" },
  HALF_10K: { value: "HALF_10K" },
  BEGINNER_5K: { value: "BEGINNER_5K" },
  TRAIL: { value: "TRAIL" },
  CITY_RUN: { value: "CITY_RUN" },
  NIGHT_RUN: { value: "NIGHT_RUN" },
  TRAVEL_RUN: { value: "TRAVEL_RUN" },
  PERSONAL_BEST: { value: "PERSONAL_BEST" },
  CREW: { value: "CREW" },
  FIRST_RACE: { value: "FIRST_RACE" },
} as const satisfies EnumObject;

export type RunningKeyword = keyof typeof RunningKeywordTypes;

export const RunningPaceTypes = {
  OVER_7: { value: "OVER_7" },
  FROM_6_TO_7: { value: "FROM_6_TO_7" },
  FROM_5_TO_6: { value: "FROM_5_TO_6" },
  UNDER_5: { value: "UNDER_5" },
  UNKNOWN: { value: "UNKNOWN" },
} as const satisfies EnumObject;

export type RunningPace = keyof typeof RunningPaceTypes;
