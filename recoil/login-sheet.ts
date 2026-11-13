import { atom } from "recoil";

import type { LoginPromptTrigger } from "@/util/analytics-util";

export const loginSheetState = atom<{
  open: boolean;
  reason: string;
  trigger?: LoginPromptTrigger;
}>({
  key: "loginSheetState",
  default: { open: false, reason: "" },
});
