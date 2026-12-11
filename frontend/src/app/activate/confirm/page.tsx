"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useState } from "react";

import { confirmAlumniActivation } from "@/lib/api";

export default function ActivateConfirmPage() {
  return (
    <Suspense
      fallback={
        <main className="grid min-h-screen place-items-center bg-[#f4f1e9] text-[#71827d]">
          Loading activation...
        </main>
      }
    >
      <ConfirmActivation />
    </Suspense>
  );
}

function ConfirmActivation() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get("token") ?? "";
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    const form = new FormData(event.currentTarget);

    try {
      await confirmAlumniActivation(
        token,
        String(form.get("password")),
        String(form.get("password_confirmation")),
      );
      router.replace("/login?activated=1");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not activate account.");
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f4f1e9] text-[#15342f]">
      <header className="mx-auto flex w-full max-w-4xl items-center justify-between px-5 py-6 sm:px-8">
        <Link className="font-semibold" href="/">
          Alumni Bridges
        </Link>
        <Link className="text-sm font-semibold text-[#42625b]" href="/activate">
          New link
        </Link>
      </header>

      <div className="mx-auto w-full max-w-xl px-5 py-20 sm:px-8">
        <section className="rounded-3xl border border-[#c9d5cf] bg-white p-7 shadow-[0_24px_70px_rgba(30,62,55,0.08)] sm:p-10">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#467066]">
            Account activation
          </p>
          <h1 className="display mt-3 text-4xl font-semibold tracking-[-0.035em]">
            Create your password.
          </h1>
          <p className="mt-3 leading-7 text-[#647a74]">
            Use at least 12 characters with letters and numbers. This one-time
            link cannot be reused.
          </p>

          {!token && (
            <p className="mt-7 rounded-xl bg-amber-50 p-4 text-sm text-amber-900" role="alert">
              This activation link is incomplete. Request a new link.
            </p>
          )}
          <form className="mt-8 grid gap-5" onSubmit={handleSubmit}>
            <label className="grid gap-2 text-sm font-semibold">
              New password
              <input
                autoComplete="new-password"
                className="rounded-xl border border-[#b8c8c1] px-4 py-3 font-normal outline-none focus:border-[#2b7667] focus:ring-2 focus:ring-[#d5e5dc]"
                minLength={12}
                name="password"
                required
                type="password"
              />
            </label>
            <label className="grid gap-2 text-sm font-semibold">
              Confirm password
              <input
                autoComplete="new-password"
                className="rounded-xl border border-[#b8c8c1] px-4 py-3 font-normal outline-none focus:border-[#2b7667] focus:ring-2 focus:ring-[#d5e5dc]"
                minLength={12}
                name="password_confirmation"
                required
                type="password"
              />
            </label>
            {error && (
              <p className="rounded-xl bg-rose-50 p-4 text-sm text-rose-800" role="alert">
                {error}
              </p>
            )}
            <button
              className="mt-2 rounded-full bg-[#174d42] px-5 py-3.5 font-semibold text-white disabled:opacity-60"
              disabled={submitting || !token}
              type="submit"
            >
              {submitting ? "Activating..." : "Activate account"}
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}
