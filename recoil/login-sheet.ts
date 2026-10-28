import { atom } from "recoil";

export const loginSheetState = atom<{ open: boolean; reason: string }>({
  key: "loginSheetState",
  default: { open: false, reason: "" },
});
