import { atom } from "recoil";

import { MyProfile } from "@/core/member/types";

// 로그인한 내 프로필. null 이면 비로그인. isLoaded 가 false 면 아직 확인 전이다.
export const myProfileState = atom<{
  myProfile: MyProfile | null;
  isLoaded: boolean;
}>({
  key: "myProfileState",
  default: { myProfile: null, isLoaded: false },
});
