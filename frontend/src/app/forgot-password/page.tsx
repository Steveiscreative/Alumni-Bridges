"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";

import { requestPasswordReset } from "@/lib/api";

export default function ForgotPasswordPage() {
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    const form = new FormData(event.currentTarget);

    try {
      await requestPasswordReset(String(form.get("email")));
      setSent(true);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not request reset.");
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f4f1e9] text-[#15342f]">
      <header className="mx-auto flex w-full max-w-4xl items-center justify-between px-5 py-6 sm:px-8">
        <Link className="font-semibold" href="/">
          Alumni Bridges
        </Link>
        <Link className="text-sm font-semibold text-[#42625b]" href="/login">
          Sign in
        </Link>
      </header>

      <div className="mx-auto w-full max-w-lg px-5 py-20 sm:px-8">
        <section className="rounded-3xl border border-[#c9d5cf] bg-white p-7 shadow-[0_24px_70px_rgba(30,62,55,0.08)] sm:p-10">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#467066]">
            Account recovery
          </p>
          <h1 className="display mt-3 text-4xl font-semibold tracking-[-0.035em]">
            Reset your password.
          </h1>

          {sent ? (
            <div className="mt-7">
              <p className="font-semibold">Check your email</p>
              <p className="mt-2 leading-7 text-[#647a74]">
                If that email belongs to an account, a 30-minute reset link
                has been sent. The response is the same for every address to
                protect account privacy.
              </p>
            </div>
          ) : (
            <>
              <p className="mt-4 leading-7 text-[#647a74]">
                Enter the email associated with your alumni account.
              </p>
              <form className="mt-8 grid gap-5" onSubmit={handleSubmit}>
                <label className="grid gap-2 text-sm font-semibold">
                  Email
                  <input
                    autoComplete="email"
                    className="rounded-xl border border-[#b8c8c1] px-4 py-3 font-normal outline-none focus:border-[#2b7667] focus:ring-2 focus:ring-[#d5e5dc]"
                    name="email"
                    required
                    type="email"
                  />
                </label>
                {error && (
                  <p className="rounded-xl bg-rose-50 p-4 text-sm text-rose-800" role="alert">
                    {error}
                  </p>
                )}
                <button
                  className="rounded-full bg-[#174d42] px-5 py-3.5 font-semibold text-white disabled:opacity-60"
                  disabled={submitting}
                  type="submit"
                >
                  {submitting ? "Sending..." : "Send reset link"}
                </button>
              </form>
            </>
          )}
        </section>
      </div>
    </main>
  );
}
