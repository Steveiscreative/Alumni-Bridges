"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import type { AdminUser, AuthUser } from "@/lib/api";

type AuthState = {
  alumni: AuthUser | null;
  admin: AdminUser | null;
  hydrated: boolean;
  setAlumni: (alumni: AuthUser | null) => void;
  setAdmin: (admin: AdminUser | null) => void;
  setHydrated: (hydrated: boolean) => void;
  clearAlumni: () => void;
  clearAdmin: () => void;
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      alumni: null,
      admin: null,
      hydrated: false,
      setAlumni: (alumni) =>
        set({ alumni, ...(alumni ? { admin: null } : {}) }),
      setAdmin: (admin) =>
        set({ admin, ...(admin ? { alumni: null } : {}) }),
      setHydrated: (hydrated) => set({ hydrated }),
      clearAlumni: () => set({ alumni: null }),
      clearAdmin: () => set({ admin: null }),
    }),
    {
      name: "alumni-bridges-auth",
      version: 1,
      skipHydration: true,
      storage: createJSONStorage(() => localStorage),
      partialize: ({ alumni, admin }) => ({ alumni, admin }),
    },
  ),
);
