// 날짜 포맷 유틸. 화면 표시용 포맷은 여기에 모으고 컴포넌트 안에서 직접 getMonth()+1 하지 않는다.

export const pad2 = (n: number) => String(n).padStart(2, "0");

export const toValidDate = (dateLike: string | Date): Date | null => {
  const d = typeof dateLike === "string" ? new Date(dateLike) : dateLike;
  return Number.isNaN(d.getTime()) ? null : d;
};

// "2025-01-27T05:00:00Z" → "2025-01-27 14:00:00" (로컬 시간)
export function formatDate(isoDate: string): string {
  const d = new Date(isoDate);
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(
    d.getDate(),
  )} ${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`;
}

export const getDateMonthsAgo = (monthsBack: number): Date => {
  const today = new Date();
  return new Date(today.setMonth(today.getMonth() - monthsBack));
};

export const addDays = (date: Date, days: number): Date => {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
};

// Date → "2025-01-27" (서버 LocalDate 파라미터용)
export function dateToYmdStr(
  date: Date | undefined | null,
  delimiter = "-",
): string {
  if (date === undefined || date === null || typeof date !== "object") {
    return "";
  }
  return `${date.getFullYear()}${delimiter}${pad2(
    date.getMonth() + 1,
  )}${delimiter}${pad2(date.getDate())}`;
}

// Date | string → "2025-01-27 14:00:00" (서버 LocalDateTime 파라미터용)
export function dateToYmdHmsStr(
  date: Date | undefined | null | string,
): string | null {
  if (!date) {
    return null;
  }
  const d = typeof date === "string" ? new Date(date) : date;
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(
    d.getDate(),
  )} ${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`;
}

export const KO_DAYS = ["일", "월", "화", "수", "목", "금", "토"] as const;

// "2025-01-27" → "2025.01.27(월)"
export const formatDateWithDayAndDot = (dateLike: string | Date): string => {
  const d = toValidDate(dateLike);
  if (!d) return "";
  return `${d.getFullYear()}.${pad2(d.getMonth() + 1)}.${pad2(d.getDate())}(${
    KO_DAYS[d.getDay()]
  })`;
};

// "2025-01-27T14:00" → "01.27(월) 14:00"
export const formatDateTimeCompact = (dateLike: string | Date): string => {
  const d = toValidDate(dateLike);
  if (!d) return "";
  return `${pad2(d.getMonth() + 1)}.${pad2(d.getDate())}(${
    KO_DAYS[d.getDay()]
  }) ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
};

// 두 날짜 사이 일수 (end - start). 시간은 무시하고 날짜만 비교.
export const getSafeDayDifference = (
  start: Date | string | null | undefined,
  end: Date | string | null | undefined,
): number => {
  if (!start || !end) return 0;
  const s = new Date(start);
  const e = new Date(end);
  if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime())) return 0;
  s.setHours(0, 0, 0, 0);
  e.setHours(0, 0, 0, 0);
  return Math.round((e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24));
};

// "2026-11-15T08:00:00" → "11.15"
export const formatMonthDay = (dateLike: string | Date): string => {
  const d = toValidDate(dateLike);
  if (!d) return "";
  return `${d.getMonth() + 1}.${pad2(d.getDate())}`;
};

// "2026-11-15T08:00:00" → "11.15(일)"
export const formatMonthDayWithWeekday = (dateLike: string | Date): string => {
  const d = toValidDate(dateLike);
  if (!d) return "";
  return `${formatMonthDay(d)}(${KO_DAYS[d.getDay()]})`;
};

// "2026-11-15T08:00:00" → "08:00"
export const formatHourMinute = (dateLike: string | Date): string => {
  const d = toValidDate(dateLike);
  if (!d) return "";
  return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
};

// 달력 한 달 칸. 1일 앞의 빈칸은 null, month 는 Date 처럼 0부터
export const getMonthCalendarDays = (
  year: number,
  month: number,
): (number | null)[] => {
  const firstWeekday = new Date(year, month, 1).getDay();
  const lastDate = new Date(year, month + 1, 0).getDate();
  return [
    ...Array.from({ length: firstWeekday }, () => null),
    ...Array.from({ length: lastDate }, (_, i) => i + 1),
  ];
};
