import {
  RaceDetail,
  RaceDetailTab,
  RaceUpdateFormValues,
  RaceUpdateRequest,
} from "@/core/race/types";
import { getSafeDayDifference } from "@/util/date-util";

export const getDaysUntilRace = (startAt: string, today: Date = new Date()) =>
  getSafeDayDifference(today, startAt);

export const isRaceEnded = (startAt: string, today: Date = new Date()) =>
  getDaysUntilRace(startAt, today) < 0;

// 진행 중인 대회는 D-day 가까운 순, 끝난 대회는 그 뒤에 최근 순
export const sortRacesUpcomingFirst = <T extends { startAt: string }>(
  races: T[],
  today: Date = new Date(),
) => {
  const upcoming = races.filter(r => !isRaceEnded(r.startAt, today));
  const ended = races.filter(r => isRaceEnded(r.startAt, today));
  return [
    ...upcoming.sort((a, b) => a.startAt.localeCompare(b.startAt)),
    ...ended.sort((a, b) => b.startAt.localeCompare(a.startAt)),
  ];
};

// 이벤트 상세 탭을 바꾼 주소. 들어온 하단 탭(from) 같은 다른 쿼리는 그대로 둔다
export const getRaceDetailTabHref = (
  pathname: string,
  searchParams: URLSearchParams,
  tab: RaceDetailTab,
) => {
  const params = new URLSearchParams(searchParams);
  if (tab === "run") {
    params.set("tab", "run");
  } else {
    params.delete("tab");
  }
  const query = params.toString();
  return query ? `${pathname}?${query}` : pathname;
};

// 후기는 대회 당일 00시부터 쓸 수 있다
export const isReviewOpen = (startAt: string, today: Date = new Date()) =>
  getDaysUntilRace(startAt, today) <= 0;

export const isRegistrationOpen = (
  race: Pick<RaceDetail, "registrationStatus">,
) =>
  race.registrationStatus === "OPEN" ||
  race.registrationStatus === "CLOSING_SOON";

// "2026-11-15T08:00:00" → datetime-local 입력값 "2026-11-15T08:00"
export const toRaceUpdateFormValues = (
  race: RaceDetail,
): RaceUpdateFormValues => ({
  name: race.name,
  location: race.location,
  startAt: race.startAt.slice(0, 16),
  imageUrl: race.imageUrl ?? "",
  registrationStartDate: race.registrationStartDate ?? "",
  registrationEndDate: race.registrationEndDate ?? "",
  registrationUrl: race.registrationUrl ?? "",
});

const toNullableString = (value: string) => value.trim() || undefined;

export const toRaceUpdateRequest = (
  values: RaceUpdateFormValues,
): RaceUpdateRequest => ({
  name: values.name.trim(),
  location: values.location.trim(),
  startAt: values.startAt,
  imageUrl: toNullableString(values.imageUrl),
  registrationStartDate: toNullableString(values.registrationStartDate),
  registrationEndDate: toNullableString(values.registrationEndDate),
  registrationUrl: toNullableString(values.registrationUrl),
});
