import { ReadonlyURLSearchParams } from "next/navigation";

export default function createLinkWithParamsUtil({
  baseURL,
  oldParams,
  newParams,
}: {
  baseURL: string;
  oldParams: ReadonlyURLSearchParams;
  newParams: Record<
    string,
    string | number | boolean | null | undefined | (string | number | boolean)[]
  >;
}): string {
  const currentParams = new URLSearchParams(oldParams);

  for (const [key, value] of Object.entries(newParams)) {
    if (Array.isArray(value)) {
      currentParams.delete(key);
      value.forEach(item => {
        if (item !== null && item !== undefined) {
          currentParams.append(key, String(item));
        }
      });
    } else if (value !== null && value !== undefined) {
      currentParams.set(key, String(value));
    } else {
      currentParams.delete(key);
    }
  }

  return `${baseURL}?${currentParams.toString()}`;
}
