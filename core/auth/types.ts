// clrew-api module/auth/dto 와 1:1
export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
  tokenType: string;
  expiresIn: number;
}

export interface SignupRequest {
  email: string;
  password: string;
  name: string;
  // [선택] 대회 · 챌린지 추천 알림 (백엔드에 아직 없음)
  marketingAgreed: boolean;
}

export interface SignupResponse {
  memberId: number;
}

export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 24;
export const MEMBER_NAME_MAX_LENGTH = 33;

export interface SignUpFormValues extends SignupRequest {
  passwordConfirm: string;
  nameChecked: boolean;
  agreeTerms: boolean;
}
