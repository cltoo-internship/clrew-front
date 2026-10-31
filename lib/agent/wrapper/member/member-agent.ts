import { OnboardingRequest } from "@/core/member/types";
import { typeSafeGet } from "@/lib/agent/type-safe-agent";
import { mockApi } from "@/lib/mock/mock-api";
import { MemberMock } from "@/lib/mock/mock-member";

export const MemberAgent = {
  getMyProfile: () => typeSafeGet("/api/v1/client/members/me"),

  checkNameAvailable: (name: string) =>
    typeSafeGet("/api/v1/public/members/names/availability", { name }),

  // 백엔드에 아직 없는 API
  saveOnboarding: (body: OnboardingRequest) =>
    mockApi("put", "/api/v1/client/members/me/onboarding", () =>
      MemberMock.saveOnboarding(body),
    ),
};
