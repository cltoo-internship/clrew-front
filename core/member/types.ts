import { RunningKeyword, RunningPace } from "@/core/member/enums";
import { components } from "@/public/generated/types/api";

export type MyProfile = components["schemas"]["MyProfileResponse"];

export type OnboardingRequest = components["schemas"]["OnboardingRequest"];

export interface OnboardingFormValues {
  interestKeywords: RunningKeyword[];
  runningPace: RunningPace | null;
}
