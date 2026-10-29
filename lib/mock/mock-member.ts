import { StatusCodes } from "http-status-codes";

import {
  LoginRequest,
  LoginResponse,
  SignupRequest,
  SignupResponse,
} from "@/core/auth/types";
import {
  MemberNameAvailability,
  MyProfile,
  OnboardingRequest,
} from "@/core/member/types";
import {
  createMockAccessToken,
  MockApiError,
  requireLoggedInMemberId,
} from "@/lib/mock/mock-api";

type MockMember = MyProfile & { password: string };

export const MOCK_ME_ID = 1;

const ACCESS_TOKEN_EXPIRES_IN_SECONDS = 60 * 60 * 24;

const members: MockMember[] = [
  {
    id: MOCK_ME_ID,
    email: "runner@example.com",
    password: "password1234",
    name: "하늘",
  },
  { id: 2, email: "doyun@example.com", password: "password1234", name: "도윤" },
  { id: 3, email: "minji@example.com", password: "password1234", name: "민지" },
  {
    id: 4,
    email: "seoyeon@example.com",
    password: "password1234",
    name: "서연",
  },
  {
    id: 5,
    email: "jaehyun@example.com",
    password: "password1234",
    name: "재현",
  },
  { id: 6, email: "jiwoo@example.com", password: "password1234", name: "지우" },
  { id: 7, email: "sujin@example.com", password: "password1234", name: "수진" },
  {
    id: 8,
    email: "hyunwoo@example.com",
    password: "password1234",
    name: "현우",
  },
  { id: 9, email: "soyun@example.com", password: "password1234", name: "소윤" },
  {
    id: 10,
    email: "taeho@example.com",
    password: "password1234",
    name: "태호",
  },
  {
    id: 11,
    email: "yerin@example.com",
    password: "password1234",
    name: "예린",
  },
].map(
  (member): MockMember => ({
    ...member,
    role: "USER",
    createdAt: "2026-09-01T10:00:00",
    runningPace: member.id === MOCK_ME_ID ? "FROM_5_TO_6" : null,
    interestKeywords:
      member.id === MOCK_ME_ID ? ["HALF_10K", "TRAVEL_RUN"] : [],
  }),
);

export const findMemberName = (memberId: number) =>
  members.find(member => member.id === memberId)?.name ?? null;

const isNameTaken = (name: string) => members.some(m => m.name === name.trim());

const findMe = () => {
  const memberId = requireLoggedInMemberId();
  const member = members.find(m => m.id === memberId);
  if (!member) {
    throw new MockApiError(
      StatusCodes.UNAUTHORIZED,
      "E001",
      "로그인을 해주세요.",
    );
  }
  return member;
};

export const MemberMock = {
  login: ({ email, password }: LoginRequest): LoginResponse => {
    const member = members.find(
      m => m.email === email.trim() && m.password === password,
    );
    if (!member) {
      throw new MockApiError(
        StatusCodes.BAD_REQUEST,
        "E005",
        "이메일 또는 비밀번호가 올바르지 않습니다.",
      );
    }
    return {
      accessToken: createMockAccessToken(member.id),
      tokenType: "Bearer",
      expiresIn: ACCESS_TOKEN_EXPIRES_IN_SECONDS,
    };
  },

  signup: ({ email, password, name }: SignupRequest): SignupResponse => {
    if (members.some(m => m.email === email.trim())) {
      throw new MockApiError(
        StatusCodes.CONFLICT,
        "E005",
        "이미 가입된 이메일입니다.",
      );
    }
    if (isNameTaken(name)) {
      throw new MockApiError(
        StatusCodes.CONFLICT,
        "E005",
        "이미 사용 중인 닉네임입니다.",
      );
    }
    const member: MockMember = {
      id: Math.max(...members.map(m => m.id)) + 1,
      email: email.trim(),
      password,
      name: name.trim(),
      role: "USER",
      createdAt: new Date().toISOString(),
      runningPace: null,
      interestKeywords: [],
    };
    members.push(member);
    return { memberId: member.id };
  },

  getMyProfile: (): MyProfile => {
    const { password: _password, ...profile } = findMe();
    return profile;
  },

  checkNameAvailable: (name: string): MemberNameAvailability => ({
    available: !isNameTaken(name),
  }),

  saveOnboarding: ({ interestKeywords, runningPace }: OnboardingRequest) => {
    const member = findMe();
    member.interestKeywords = interestKeywords;
    member.runningPace = runningPace;
  },
};
