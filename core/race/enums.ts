import { EnumObject } from "@/util/enum-utils";

export const RaceRegistrationStatusTypes = {
  UPCOMING: { value: "UPCOMING", tagClassName: "bg-gray-50 text-gray-700" },
  OPEN: { value: "OPEN", tagClassName: "bg-green-50 text-green-800" },
  CLOSING_SOON: {
    value: "CLOSING_SOON",
    tagClassName: "bg-red-50 text-red-700",
  },
  CLOSED: { value: "CLOSED", tagClassName: "bg-gray-50 text-gray-700" },
  FINISHED: { value: "FINISHED", tagClassName: "bg-gray-50 text-gray-700" },
} as const satisfies EnumObject;

export type RaceRegistrationStatus = keyof typeof RaceRegistrationStatusTypes;

export const RaceRegionTypes = {
  SEOUL: { value: "SEOUL" },
  GYEONGGI: { value: "GYEONGGI" },
  INCHEON: { value: "INCHEON" },
  DAEGU: { value: "DAEGU" },
  GANGWON: { value: "GANGWON" },
} as const satisfies EnumObject;

export type RaceRegion = keyof typeof RaceRegionTypes;

export const RaceSortTypes = {
  RECOMMENDED: { value: "RECOMMENDED" },
  START_AT: { value: "START_AT" },
} as const satisfies EnumObject;

export type RaceSort = keyof typeof RaceSortTypes;
