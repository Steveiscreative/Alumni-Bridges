"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { useAuthStore } from "@/stores/auth-store";
import { SiteHeader } from "@/components/SiteHeader";

export default function AccountPage() {
  const router = useRouter();
  const user = useAuthStore((state) => state.alumni);
  const hydrated = useAuthStore((state) => state.hydrated);

  useEffect(() => {
    if (hydrated && !user) router.replace("/login");
  }, [hydrated, router, user]);

  return (
    <main className="min-h-screen bg-stone-100 text-slate-950">
      <SiteHeader />

      <section className="mx-auto w-full max-w-3xl px-6 py-16">
        {!hydrated && (
          <div className="rounded-3xl bg-white p-10 text-slate-500 shadow-sm">
            Loading secure session...
          </div>
        )}
        {hydrated && user && (
          <div className="rounded-3xl bg-slate-950 p-10 text-white shadow-2xl shadow-slate-900/10">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-teal-300">
              Authenticated session
            </p>
            <h1 className="mt-5 text-4xl font-semibold tracking-tight">
              Welcome, {user.first_name}.
            </h1>
            <p className="mt-4 leading-7 text-slate-300">
              You are securely signed in as student {user.student_id}. Your
              password and session identifier remain outside browser JavaScript.
            </p>
            <div className="mt-8 grid gap-4 border-t border-white/15 pt-7 sm:grid-cols-2">
              <div>
                <p className="text-xs uppercase tracking-[0.16em] text-slate-500">
                  Name
                </p>
                <p className="mt-2 font-medium">
                  {user.first_name} {user.last_name}
                </p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.16em] text-slate-500">
                  Access role
                </p>
                <p className="mt-2 font-medium">{user.role_id}</p>
              </div>
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                className="rounded-full bg-white px-5 py-3 text-sm font-semibold text-slate-950"
                href="/account/edit"
              >
                Edit account
              </Link>
              <Link
                className="rounded-full border border-white/25 px-5 py-3 text-sm font-semibold text-white"
                href="/community/privacy"
              >
                Profile & privacy
              </Link>
              <Link
                className="rounded-full border border-white/25 px-5 py-3 text-sm font-semibold text-white"
                href="/connections"
              >
                Connections
              </Link>
              <Link
                className="rounded-full border border-white/25 px-5 py-3 text-sm font-semibold text-white"
                href="/alumni"
              >
                Browse alumni
              </Link>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
