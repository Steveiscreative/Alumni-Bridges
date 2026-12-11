"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { AuthUser, getSession, signOut } from "@/lib/api";

export default function AccountPage() {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getSession()
      .then((session) => {
        if (!session) {
          router.replace("/login");
          return;
        }
        setUser(session);
      })
      .catch((cause) => {
        setError(cause instanceof Error ? cause.message : "Session unavailable.");
      })
      .finally(() => setLoading(false));
  }, [router]);

  async function handleSignOut() {
    try {
      await signOut();
      router.replace("/login");
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not sign out.");
    }
  }

  return (
    <main className="min-h-screen bg-stone-100 text-slate-950">
      <nav className="mx-auto flex w-full max-w-7xl items-center justify-between px-6 py-8 lg:px-10">
        <Link className="flex items-center gap-3 font-semibold tracking-tight" href="/">
          <span className="grid size-9 place-items-center rounded-full bg-teal-700 text-sm text-white">
            AB
          </span>
          Alumni Bridges
        </Link>
        {user && (
          <button
            className="text-sm font-semibold text-slate-600 hover:text-teal-700"
            onClick={handleSignOut}
          >
            Sign out
          </button>
        )}
      </nav>

      <section className="mx-auto w-full max-w-3xl px-6 py-16">
        {loading && (
          <div className="rounded-3xl bg-white p-10 text-slate-500 shadow-sm">
            Loading secure session...
          </div>
        )}
        {error && (
          <div className="rounded-3xl border border-rose-200 bg-rose-50 p-8 text-rose-900">
            {error}
          </div>
        )}
        {user && (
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
