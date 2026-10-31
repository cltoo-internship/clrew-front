import { LoginRequest, SignupRequest } from "@/core/auth/types";
import { typeSafePost } from "@/lib/agent/type-safe-agent";

export const AuthAgent = {
  login: (body: LoginRequest) =>
    typeSafePost("/api/v1/public/auth/login", body),

  signup: (body: SignupRequest) =>
    typeSafePost("/api/v1/public/auth/signup", body),
};
