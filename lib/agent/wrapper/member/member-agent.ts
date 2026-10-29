import { OnboardingRequest } from "@/core/member/types";
import { mockApi } from "@/lib/mock/mock-api";
import { MemberMock } from "@/lib/mock/mock-member";

// clrew-api MemberClientController 와 같은 path. 백엔드를 띄워 bun gen 하면 typeSafeGet 으로 바꾼다.
export const MemberAgent = {
  getMyProfile: () =>
    mockApi("get", "/api/v1/client/members/me", () =>
      MemberMock.getMyProfile(),
    ),

  // 백엔드에 아직 없는 API
  checkNameAvailable: (name: string) =>
    mockApi("get", "/api/v1/public/members/names/availability", () =>
      MemberMock.checkNameAvailable(name),
    ),

  saveOnboarding: (body: OnboardingRequest) =>
    mockApi("put", "/api/v1/client/members/me/onboarding", () =>
      MemberMock.saveOnboarding(body),
    ),
};
