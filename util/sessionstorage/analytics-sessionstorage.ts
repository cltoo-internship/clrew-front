import type {
  EventCardSource,
  PostCreateEntry,
  PostViewSource,
  SignupEntry,
} from "@/util/analytics-util";

// 누른 화면과 도착한 화면이 다른 이벤트(event_card_click → event_detail_view 등)의 출처를 넘겨 둔다.
// 도착 화면에서 한 번 꺼내 쓰고 지운다
type PendingAnalyticsContext = {
  eventCardSource: EventCardSource;
  signupEntry: SignupEntry;
  postViewSource: PostViewSource;
  postCreateEntry: PostCreateEntry;
};

const getKey = (name: keyof PendingAnalyticsContext) => `analytics-${name}`;

export const savePendingAnalyticsContext = <
  Name extends keyof PendingAnalyticsContext,
>(
  name: Name,
  value: PendingAnalyticsContext[Name],
) => {
  try {
    sessionStorage.setItem(getKey(name), value);
  } catch {
    // 저장소를 못 쓰면 출처 없이 보낸다
  }
};

export const takePendingAnalyticsContext = <
  Name extends keyof PendingAnalyticsContext,
>(
  name: Name,
): PendingAnalyticsContext[Name] | null => {
  try {
    const value = sessionStorage.getItem(getKey(name));
    sessionStorage.removeItem(getKey(name));
    return value as PendingAnalyticsContext[Name] | null;
  } catch {
    return null;
  }
};

export const peekPendingAnalyticsContext = <
  Name extends keyof PendingAnalyticsContext,
>(
  name: Name,
): PendingAnalyticsContext[Name] | null => {
  try {
    return sessionStorage.getItem(getKey(name)) as
      | PendingAnalyticsContext[Name]
      | null;
  } catch {
    return null;
  }
};
