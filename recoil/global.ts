import { atom } from "recoil";

// 전역 로딩 오버레이 on/off. 페이지 단위 로딩은 각 훅의 isLoading 을 쓰고, 화면 전체를 막아야 할 때만 쓴다.
export const globalLoadingState = atom({
  key: "globalLoadingState",
  default: false,
});
