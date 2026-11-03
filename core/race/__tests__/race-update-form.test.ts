import { describe, expect, it } from "vitest";

import { RaceDetail } from "@/core/race/types";
import {
  toRaceUpdateFormValues,
  toRaceUpdateRequest,
} from "@/core/race/utils";

const race = {
  id: 8,
  name: "MBN서울마라톤",
  location: "광화문광장",
  startAt: "2026-11-15T08:00:00",
  imageUrl: undefined,
  registrationStartDate: "2026-09-18",
  registrationEndDate: undefined,
  registrationUrl: "https://cltoo.com/ko/product/441",
  bookmarkedMemberCount: 0,
  communityId: 8,
  registrationStatus: "CLOSED",
} as RaceDetail;

describe("race update form", () => {
  it("대회 정보를 입력값으로 바꾼다 (없는 값은 빈 문자열, 일시는 분까지)", () => {
    expect(toRaceUpdateFormValues(race)).toEqual({
      name: "MBN서울마라톤",
      location: "광화문광장",
      startAt: "2026-11-15T08:00",
      imageUrl: "",
      registrationStartDate: "2026-09-18",
      registrationEndDate: "",
      registrationUrl: "https://cltoo.com/ko/product/441",
    });
  });

  it("빈 입력값은 보내지 않고 앞뒤 공백을 지운다", () => {
    expect(
      toRaceUpdateRequest({
        ...toRaceUpdateFormValues(race),
        name: "  MBN서울마라톤 ",
        registrationUrl: "  ",
      }),
    ).toEqual({
      name: "MBN서울마라톤",
      location: "광화문광장",
      startAt: "2026-11-15T08:00",
      imageUrl: undefined,
      registrationStartDate: "2026-09-18",
      registrationEndDate: undefined,
      registrationUrl: undefined,
    });
  });
});
