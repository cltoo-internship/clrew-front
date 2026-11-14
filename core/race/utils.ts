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

// 이벤트 상세 정보 나눠요 게시판으로 바로 가는 주소(E5-1-2 [정보 더 보기]).
// 탭이 헤더 아래 붙은 위치(E1-2)로 스크롤되고, 넘긴 말머리가 골라진 채 열린다. 커뮤니티 탭에서만 쓰므로 from=community 다
export const RACE_BOARD_VIEW = "board";

export const getRaceBoardHref = (raceId: number, categoryId?: number) => {
  const params = new URLSearchParams({
    from: "community",
    view: RACE_BOARD_VIEW,
  });
  if (categoryId !== undefined) params.set("categoryId", String(categoryId));
  return `/races/${raceId}?${params.toString()}`;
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
