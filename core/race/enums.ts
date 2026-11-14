import { EnumObject } from "@/util/enum-utils";

export const RaceRegistrationStatusTypes = {
  UPCOMING: { value: "UPCOMING", tagClassName: "bg-gray-50 text-gray-700" },
  OPEN: { value: "OPEN", tagClassName: "bg-brand-500 text-gray-950" },
  CLOSING_SOON: {
    value: "CLOSING_SOON",
    tagClassName: "bg-red-50 text-red-500",
  },
  CLOSED: { value: "CLOSED", tagClassName: "bg-red-50 text-red-500" },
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
  DDAY: { value: "DDAY" },
} as const satisfies EnumObject;

export type RaceSort = keyof typeof RaceSortTypes;

// 서버 courses 의 정해진 거리. 그 밖의 값은 클투에 직접 적힌 거리 문구라 그대로 보여 준다
export const RaceCourseTypes = {
  FIVE_KM: { value: "FIVE_KM" },
  TEN_KM: { value: "TEN_KM" },
  HALF: { value: "HALF" },
  FULL: { value: "FULL" },
} as const satisfies EnumObject;

export type RaceCourse = keyof typeof RaceCourseTypes;
