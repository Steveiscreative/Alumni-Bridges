"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

import { adminSignIn } from "@/lib/api";
import { useAuthStore } from "@/stores/auth-store";

export default function AdminLoginPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const setAdmin = useAuthStore((state) => state.setAdmin);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);

    const form = new FormData(event.currentTarget);

    try {
      const admin = await adminSignIn(
        String(form.get("email")),
        String(form.get("password")),
      );
      setAdmin(admin);
      router.push("/admin");
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Staff sign in failed.");
      setSubmitting(false);
    }
  }

  return (
    <main className="grid min-h-screen bg-[#f4f1e9] text-[#15342f] lg:grid-cols-[0.95fr_1.05fr]">
      <section className="flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-md">
          <Link className="flex items-center gap-3 font-semibold" href="/">
            <span className="grid size-9 place-items-center rounded-full bg-[#174d42] text-xs text-white">
              AB
            </span>
            Alumni Bridges
          </Link>
          <p className="mt-16 text-sm font-semibold uppercase tracking-[0.16em] text-[#467066]">
            Staff workspace
          </p>
          <h1 className="display mt-3 text-5xl font-semibold leading-none tracking-[-0.035em]">
            Sign in to operations.
          </h1>
          <p className="mt-4 leading-7 text-[#5e746e]">
            Access alumni records, institutional reference data, giving, and
            community administration.
          </p>

          <form className="mt-9 grid gap-5" onSubmit={handleSubmit}>
            <label className="grid gap-2 text-sm font-semibold text-[#274a43]">
              Staff email
              <input
                autoComplete="username"
                className="rounded-xl border border-[#b8c8c1] bg-white px-4 py-3 outline-none transition focus:border-[#2b7667] focus:ring-2 focus:ring-[#d5e5dc]"
                maxLength={255}
                name="email"
                required
                type="email"
              />
            </label>
            <label className="grid gap-2 text-sm font-semibold text-[#274a43]">
              Password
              <input
                autoComplete="current-password"
                className="rounded-xl border border-[#b8c8c1] bg-white px-4 py-3 outline-none transition focus:border-[#2b7667] focus:ring-2 focus:ring-[#d5e5dc]"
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
              className="mt-2 rounded-full bg-[#174d42] px-5 py-3.5 font-semibold text-white transition hover:bg-[#103c34] disabled:cursor-wait disabled:opacity-60"
              disabled={submitting}
              type="submit"
            >
              {submitting ? "Signing in..." : "Enter staff workspace"}
            </button>
          </form>
          <p className="mt-6 text-center text-sm text-[#647a74]">
            Alumni account?{" "}
            <Link className="font-semibold text-[#174d42] underline underline-offset-4" href="/login">
              Sign in here
            </Link>
          </p>
        </div>
      </section>

      <section className="relative hidden overflow-hidden bg-[#163f37] p-14 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="absolute -right-20 -top-20 size-80 rounded-full border border-white/10" />
        <div className="absolute -bottom-44 -right-10 size-[30rem] rounded-full border border-white/10" />
        <p className="relative text-xs font-semibold uppercase tracking-[0.18em] text-[#acd0c4]">
          Institutional operations
        </p>
        <div className="relative max-w-xl">
          <h2 className="display text-6xl font-semibold leading-[0.98] tracking-[-0.04em]">
            Trusted records. Clearer relationships.
          </h2>
          <p className="mt-7 max-w-lg text-lg leading-8 text-[#b8d0c8]">
            One protected workspace for the people, reference data, giving, and
            reporting that keep your alumni program moving.
          </p>
        </div>
        <p className="relative max-w-md text-sm leading-6 text-[#88aea2]">
          Staff sessions are isolated from alumni sessions and protected by
          CSRF-checked, HTTP-only cookies.
        </p>
      </section>
    </main>
  );
}
