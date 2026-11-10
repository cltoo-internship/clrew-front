// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function isObject(value: any) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function isValidObject(obj: any) {
  return isObject(obj) && Object.keys(obj).length > 0;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function isValidArray(arr: any) {
  return Array.isArray(arr) && arr.length > 0;
}

export const getNonNullOrUndefinedSafeValue = <T>(
  value: T | null | undefined,
  defaultValue: T,
): T => (value !== undefined && value !== null ? value : defaultValue);

export const UI_COMMON_VALUES = {
  SELECT_OPTION_EMPTY: "-",
  SELECT_OPTION_ALL_STRING: "-",
  SELECT_OPTION_ALL_NUMBER: 999,
} as const;

export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + "...";
}

export function formatNumberWithCommasSafely(
  amount: number | null | undefined,
): string {
  try {
    if (amount === null || amount === undefined || Number.isNaN(amount))
      return "0";
    return amount.toLocaleString("ko-KR");
  } catch {
    return String(amount ?? 0);
  }
}

export const joinWithMiddleDot = (
  ...parts: (string | null | undefined)[]
): string => parts.filter(part => part?.trim()).join(" · ");
