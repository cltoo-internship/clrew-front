import { LoginRequest, SignupRequest } from "@/core/auth/types";
import { mockApi } from "@/lib/mock/mock-api";
import { MemberMock } from "@/lib/mock/mock-member";

// clrew-api AuthPublicController 와 같은 path. 백엔드를 띄워 bun gen 하면 typeSafePost 로 바꾼다.
export const AuthAgent = {
  login: (body: LoginRequest) =>
    mockApi("post", "/api/v1/public/auth/login", () => MemberMock.login(body)),

  signup: (body: SignupRequest) =>
    mockApi("post", "/api/v1/public/auth/signup", () =>
      MemberMock.signup(body),
    ),
};
