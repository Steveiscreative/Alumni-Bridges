"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

import { signIn } from "@/lib/api";
import { useAuthStore } from "@/stores/auth-store";

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const setAlumni = useAuthStore((state) => state.setAlumni);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);

    const form = new FormData(event.currentTarget);

    try {
      const user = await signIn(
        String(form.get("identifier")),
        String(form.get("password")),
      );
      setAlumni(user);
      router.push("/account");
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Sign in failed.");
      setSubmitting(false);
    }
  }

  return (
    <main className="grid min-h-screen bg-stone-100 lg:grid-cols-[1.1fr_0.9fr]">
      <section className="relative hidden overflow-hidden bg-slate-950 p-14 text-white lg:flex lg:flex-col lg:justify-between">
        <Link className="flex items-center gap-3 font-semibold" href="/">
          <span className="grid size-9 place-items-center rounded-full bg-teal-600 text-sm">
            AB
          </span>
          Alumni Bridges
        </Link>
        <div className="max-w-xl">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-teal-300">
            Welcome back
          </p>
          <h1 className="mt-5 text-6xl font-semibold leading-[1.04] tracking-[-0.04em]">
            Your alumni community is closer than you think.
          </h1>
        </div>
        <p className="max-w-md text-sm leading-6 text-slate-400">
          Credentials are protected by CSRF-checked, HTTP-only session cookies.
          Passwords and session data are never stored in browser JavaScript.
        </p>
      </section>

      <section className="flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-md">
          <Link className="mb-12 flex items-center gap-3 font-semibold lg:hidden" href="/">
            <span className="grid size-9 place-items-center rounded-full bg-teal-700 text-sm text-white">
              AB
            </span>
            Alumni Bridges
          </Link>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-teal-700">
            Alumni sign in
          </p>
          <h1 className="mt-3 text-4xl font-semibold tracking-[-0.04em] text-slate-950">
            Access your account
          </h1>
          <p className="mt-3 leading-7 text-slate-500">
            Use the student ID or email address associated with your alumni
            record.
          </p>

          <form className="mt-9 grid gap-5" onSubmit={handleSubmit}>
            <label className="grid gap-2 text-sm font-semibold text-slate-700">
              Student ID or email
              <input
                autoComplete="username"
                className="rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
                maxLength={255}
                name="identifier"
                required
              />
            </label>
            <label className="grid gap-2 text-sm font-semibold text-slate-700">
              Password
              <input
                autoComplete="current-password"
                className="rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
                maxLength={255}
                name="password"
                required
                type="password"
              />
            </label>

            {error && (
              <p
                className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
                role="alert"
              >
                {error}
              </p>
            )}

            <button
              className="mt-2 rounded-xl bg-teal-700 px-5 py-3.5 font-semibold text-white transition hover:bg-teal-800 disabled:cursor-wait disabled:opacity-60"
              disabled={submitting}
              type="submit"
            >
              {submitting ? "Signing in..." : "Sign in securely"}
            </button>
            <Link
              className="text-center text-sm font-semibold text-teal-800 underline underline-offset-4"
              href="/forgot-password"
            >
              Forgot your password?
            </Link>
          </form>
          <p className="mt-6 text-center text-sm text-slate-500">
            Institution staff?{" "}
            <Link
              className="font-semibold text-teal-800 underline underline-offset-4"
              href="/admin/login"
            >
              Open the staff workspace
            </Link>
          </p>
          <p className="mt-3 text-center text-sm text-slate-500">
            First time here?{" "}
            <Link
              className="font-semibold text-teal-800 underline underline-offset-4"
              href="/activate"
            >
              Activate your alumni account
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
