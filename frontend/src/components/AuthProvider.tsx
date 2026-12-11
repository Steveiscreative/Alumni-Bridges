"use client";

import { ReactNode, useEffect } from "react";

import { getAdminSession, getSession } from "@/lib/api";
import { useAuthStore } from "@/stores/auth-store";

let hydrationPromise: Promise<void> | null = null;

export function AuthProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    const validateSession = async () => {
      const [alumni, admin] = await Promise.all([
        getSession().catch(() => null),
        getAdminSession().catch(() => null),
      ]);
      useAuthStore.setState({ alumni, admin });
    };

    if (!hydrationPromise) {
      hydrationPromise = (async () => {
        await useAuthStore.persist.rehydrate();
        await validateSession();
        useAuthStore.setState({ hydrated: true });
      })();
    }

    const handleFocus = () => {
      if (document.visibilityState === "visible") void validateSession();
    };
    window.addEventListener("focus", handleFocus);
    document.addEventListener("visibilitychange", handleFocus);

    return () => {
      window.removeEventListener("focus", handleFocus);
      document.removeEventListener("visibilitychange", handleFocus);
    };
  }, []);

  return children;
}
