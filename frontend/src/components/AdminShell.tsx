"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ReactNode, useEffect } from "react";

import { adminSignOut } from "@/lib/api";
import { useAuthStore } from "@/stores/auth-store";

export function AdminShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const admin = useAuthStore((state) => state.admin);
  const hydrated = useAuthStore((state) => state.hydrated);
  const clearAdmin = useAuthStore((state) => state.clearAdmin);

  useEffect(() => {
    if (hydrated && !admin) router.replace("/admin/login");
  }, [admin, hydrated, router]);

  async function handleSignOut() {
    await adminSignOut();
    clearAdmin();
    router.replace("/admin/login");
  }

  if (!hydrated) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#f4f1e9] text-[#657a74]">
        Loading staff workspace...
      </main>
    );
  }

  if (!admin) return null;

  return (
    <main className="min-h-screen bg-[#f4f1e9] text-[#15342f]">
      <header className="border-b border-[#c9d5cf] bg-[#fffdf8]">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-5 py-5 sm:px-8 lg:px-10">
          <div className="flex items-center gap-8">
            <Link className="flex items-center gap-3 font-semibold" href="/admin">
              <span className="grid size-9 place-items-center rounded-full bg-[#174d42] text-xs text-white">
                AB
              </span>
              Alumni Bridges
            </Link>
            <nav className="hidden items-center gap-5 text-sm font-semibold text-[#5f756f] sm:flex">
              <Link className="hover:text-[#174d42]" href="/admin">
                Overview
              </Link>
              <Link className="hover:text-[#174d42]" href="/admin/alumni">
                Alumni
              </Link>
              <Link className="hover:text-[#174d42]" href="/admin/donations">
                Giving
              </Link>
              <Link className="hover:text-[#174d42]" href="/admin/reports">
                Reports
              </Link>
              <Link
                className="hover:text-[#174d42]"
                href="/admin/reference-data"
              >
                Reference data
              </Link>
              {admin.role_id >= 3 && (
                <Link className="hover:text-[#174d42]" href="/admin/staff">
                  Staff
                </Link>
              )}
            </nav>
          </div>
          <div className="flex items-center gap-4">
            <span className="hidden text-sm text-[#657a74] sm:inline">
              {admin.first_name} {admin.last_name}
            </span>
            <button
              className="text-sm font-semibold text-[#42645c] hover:text-[#174d42]"
              onClick={handleSignOut}
            >
              Sign out
            </button>
          </div>
        </div>
      </header>
      {children}
    </main>
  );
}
