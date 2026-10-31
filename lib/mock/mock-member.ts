import { OnboardingRequest } from "@/core/member/types";
import { requireLoggedInMemberId } from "@/lib/mock/mock-api";

/*
 * 회원 API 는 온보딩만 빼고 clrew-api 에 연동됐다. 남은 mock(대회 · 커뮤니티 · 챌린지)이 작성자 이름을 붙일 때도 쓴다.
 * 실제 로그인 회원의 id 는 이 목록과 맞지 않을 수 있어 이름이 null 로 나올 수 있다.
 */
export const MOCK_ME_ID = 1;

const memberNames: Record<number, string> = {
  1: "하늘",
  2: "도윤",
  3: "민지",
  4: "서연",
  5: "재현",
  6: "지우",
  7: "수진",
  8: "현우",
  9: "소윤",
  10: "태호",
  11: "예린",
};

export const findMemberName = (memberId: number) =>
  memberNames[memberId] ?? null;

export const MemberMock = {
  // 내 프로필(/members/me)은 실제 서버가 내려주므로 저장한 값을 다시 읽는 곳이 없다. 로그인 확인만 흉내낸다
  saveOnboarding: (_request: OnboardingRequest) => {
    requireLoggedInMemberId();
  },
};
