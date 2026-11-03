import { useEffect } from "react";

import { useMyProfile } from "@/hooks/agent-query/use-my-profile";

// (public)/layout.tsx · dashboard/layout.tsx 에서만 호출한다
export function useLoadMyProfile() {
  const { reloadMyProfile } = useMyProfile();

  useEffect(() => {
    reloadMyProfile();
  }, [reloadMyProfile]);
}
