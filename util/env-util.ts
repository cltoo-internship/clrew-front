const APP_BASE_URL = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

// 운영 도메인이 정해지면 여기 hostname 을 바꾼다. 스테이징 서브도메인은 운영으로 취급하지 않도록 정확히 비교한다.
const PRODUCTION_HOSTNAME = "";

export const isProductionEnv = (): boolean => {
  if (!PRODUCTION_HOSTNAME) return false;
  try {
    return new URL(APP_BASE_URL).hostname === PRODUCTION_HOSTNAME;
  } catch {
    return false;
  }
};

export const isBrowser = (): boolean => typeof window !== "undefined";
