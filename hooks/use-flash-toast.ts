"use client";

import { useEffect } from "react";

import { toast } from "@/hooks/use-toast";
import { getAndRemoveFlashToastFromSession } from "@/util/sessionstorage/flash-toast-sessionstorage";

const useFlashToast = () => {
  useEffect(() => {
    const payload = getAndRemoveFlashToastFromSession();
    if (!payload) return;

    toast(payload);
  }, []);
};

export default useFlashToast;
