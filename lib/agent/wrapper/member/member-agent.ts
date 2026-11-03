import { OnboardingRequest } from "@/core/member/types";
import { typeSafeGet, typeSafePut } from "@/lib/agent/type-safe-agent";

export const MemberAgent = {
  getMyProfile: () => typeSafeGet("/api/v1/client/members/me"),

  checkNameAvailability: (name: string) =>
    typeSafeGet("/api/v1/public/members/names/availability", { name }),

  saveOnboarding: (body: OnboardingRequest) =>
    typeSafePut("/api/v1/client/members/me/onboarding", body),
};
