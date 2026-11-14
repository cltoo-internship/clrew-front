import type { CertifyStep } from "@/hooks/use-certify-flow";
import { locales } from "@/localization/config";

export type OnboardingPage = "O1" | "O2" | "O3" | "O4";

export type HomeType = "H1" | "H2" | "H2-1" | "H2-2";

// 이벤트 카드를 누른 하단 탭 화면. 링크 없이 주소로 바로 들어오면 direct 다
export type EventCardSource = "home" | "search" | "community" | "my" | "direct";

export type SignupEntry = "S1" | "V0";

export type CertifyEntrySource = "H2" | "H2-2" | "E4" | "E5";

export type CardShareScreen = "V6" | "V7" | "M1-2-2";

export type CardShareChannel = "kakao" | "instagram";

export type PostViewSource = "E1" | "E5";

export type PostCreateEntry = "E1" | "E5-1-1" | "E5-1-3" | "E6";

export type LoginPromptTrigger =
  | "bookmark"
  | "apply"
  | "write"
  | "comment"
  | "cheer"
  | "certify";

// GA4 에 보내는 맞춤 이벤트. 이름·파라미터를 바꾸면 GA4 의 맞춤 측정기준·주요 이벤트 설정도 같이 바꿔야 한다
type AnalyticsEvents = {
  sign_up: { method: "email" };
  login: { method: "email" };
  onboarding_complete: { has_pace: boolean };
  onboarding_skip: Record<string, never>;
  join_challenge: { race_id: number };
  leave_challenge: { race_id: number };
  certify_step: { step: CertifyStep };
  certify_run: { race_count: number; distance_km: number };
  create_post: { race_id: number; category_id: number };
  create_comment: { community_id: number; post_id: number };

  onboarding_view: { page: OnboardingPage };
  onboarding_cta_click: { page: OnboardingPage; cta: "login" | "browse" };
  signup_start: { entry: SignupEntry };
  signup_complete: { entry: SignupEntry };
  personalization_complete: {
    step: "S3" | "S4";
    keywords: string;
    pace: string;
  };
  personalization_skip: { step: "S3" | "S4" };

  home_view: { type: HomeType };
  search_submit: { query: string; result_count: number; sort: string };
  search_no_result: { query: string; sort: string };
  event_card_click: { event_id: number; source: EventCardSource };
  event_detail_view: { event_id: number; source: EventCardSource };
  bookmark_toggle: { event_id: number; on: boolean };
  apply_click: { event_id: number };

  certify_entry: { source: CertifyEntrySource; event_id?: number };
  certify_week_select: { week_no: number; event_count: number };
  certify_record_input: {
    distance: number;
    duration: number;
    pace: number;
  };
  certify_confirm_modal: { action: "recheck" | "next" };
  card_background_select: {
    type: "photo" | "template";
    template?: string;
    color?: number;
  };
  card_sticker_add: { category: string; sticker_count: number };
  decorate_exit: { action: "exit" | "continue" };
  certify_success: {
    event_ids: string;
    week_no: number;
    weekly_count: string;
  };
  certify_fail: { fail_reason: string; week_no?: number };
  certify_duplicate_blocked: { source: "E4-2"; event_id?: number };
  card_save: { screen: CardShareScreen };
  card_share: { screen: CardShareScreen; channel: CardShareChannel };

  community_tab_view: { tab: "info" | "run"; scope: string };
  scope_change: { tab: "info" | "run"; from: string; to: string };
  category_filter: { from: string; to: string };
  post_view: {
    post_id: number;
    category: string;
    source: PostViewSource;
    event_id?: number;
  };
  post_create_start: { entry: PostCreateEntry; event_id?: number };
  post_submit: {
    category: string;
    photo_count: number;
    entry: PostCreateEntry;
    event_id?: number;
  };
  comment_submit: { post_id: number };
  emoji_react: {
    card_id: number;
    emoji: string;
    action: "add" | "remove";
  };
  feed_view_mode: { mode: "LATEST" | "ALL"; event_id?: number };
  event_link_click: { link: "E5-1-2"; event_id?: number };

  login_prompt_shown: { trigger: LoginPromptTrigger };
  login_prompt_action: {
    trigger: LoginPromptTrigger;
    action: "login" | "signup" | "close";
  };
};

declare global {
  interface Window {
    gtag?: (command: "event", name: string, params: object) => void;
  }
}

// 모든 이벤트에 붙이는 공통 속성. 로그인 상태는 useAnalyticsUser 가 맞춰 둔다
const commonParams: { user_id?: number; is_logged_in: boolean } = {
  is_logged_in: false,
};

export const setAnalyticsUser = (userId: number | null) => {
  commonParams.user_id = userId ?? undefined;
  commonParams.is_logged_in = userId !== null;
};

// 어느 화면에서 보냈는지. locale 은 빼고 경로만 남긴다
const LOCALE_PREFIX = new RegExp(`^/(${locales.join("|")})(?=/|$)`);

const getSourceScreen = () =>
  window.location.pathname.replace(LOCALE_PREFIX, "") || "/";

export const trackEvent = <Name extends keyof AnalyticsEvents>(
  name: Name,
  params: AnalyticsEvents[Name],
) => {
  if (typeof window === "undefined") return;
  window.gtag?.("event", name, {
    ...commonParams,
    source_screen: getSourceScreen(),
    ...params,
  });
};
