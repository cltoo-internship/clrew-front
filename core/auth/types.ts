import { components } from "@/public/generated/types/api";

export type LoginRequest = components["schemas"]["LoginRequest"];

export type LoginResponse = components["schemas"]["LoginResponse"];

export type SignupRequest = components["schemas"]["SignupRequest"];

export type SignupResponse = components["schemas"]["SignupResponse"];

export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 24;
export const MEMBER_NAME_MAX_LENGTH = 33;

export interface SignUpFormValues extends SignupRequest {
  passwordConfirm: string;
  nameChecked: boolean;
  agreeServiceTerms: boolean;
  agreePrivacyPolicy: boolean;
}
