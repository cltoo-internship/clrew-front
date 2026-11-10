import { EnumObject } from "@/util/enum-utils";

export const MemberRoleTypes = {
  USER: { value: "USER" },
  ADMIN: { value: "ADMIN" },
} as const satisfies EnumObject;

export type MemberRole = keyof typeof MemberRoleTypes;

export const RunningKeywordTypes = {
  DISTANCE_5K: { value: "DISTANCE_5K" },
  DISTANCE_10K: { value: "DISTANCE_10K" },
  DISTANCE_HALF: { value: "DISTANCE_HALF" },
  DISTANCE_FULL: { value: "DISTANCE_FULL" },
  OVERSEAS_MARATHON_TRIP: { value: "OVERSEAS_MARATHON_TRIP" },
  DOMESTIC_RUN_TRIP: { value: "DOMESTIC_RUN_TRIP" },
  TRAIL_RUNNING: { value: "TRAIL_RUNNING" },
  THEMED_BRAND_RUN: { value: "THEMED_BRAND_RUN" },
  GROUP_RUN: { value: "GROUP_RUN" },
  RUNNING_CLASS: { value: "RUNNING_CLASS" },
  OFFICIAL_RACE: { value: "OFFICIAL_RACE" },
  FAMILY_KIDS: { value: "FAMILY_KIDS" },
} as const satisfies EnumObject;

export type RunningKeyword = keyof typeof RunningKeywordTypes;

// 선택지는 Figma S3 시안(거리 4개 · 러닝 스타일 6개)을 따른다. 서버 enum 의 GROUP_RUN · RUNNING_CLASS 는 값만 남긴다
export const RunningKeywordGroups = {
  DISTANCE: ["DISTANCE_5K", "DISTANCE_10K", "DISTANCE_HALF", "DISTANCE_FULL"],
  STYLE: [
    "OVERSEAS_MARATHON_TRIP",
    "DOMESTIC_RUN_TRIP",
    "TRAIL_RUNNING",
    "THEMED_BRAND_RUN",
    "OFFICIAL_RACE",
    "FAMILY_KIDS",
  ],
} as const satisfies Record<string, readonly RunningKeyword[]>;

export type RunningKeywordGroup = keyof typeof RunningKeywordGroups;

export const RUN_TRIP_KEYWORDS: readonly RunningKeyword[] = [
  "OVERSEAS_MARATHON_TRIP",
  "DOMESTIC_RUN_TRIP",
];

export const RunningPaceTypes = {
  OVER_7: { value: "OVER_7" },
  FROM_6_TO_7: { value: "FROM_6_TO_7" },
  FROM_5_TO_6: { value: "FROM_5_TO_6" },
  UNDER_5: { value: "UNDER_5" },
  UNKNOWN: { value: "UNKNOWN" },
} as const satisfies EnumObject;

export type RunningPace = keyof typeof RunningPaceTypes;
