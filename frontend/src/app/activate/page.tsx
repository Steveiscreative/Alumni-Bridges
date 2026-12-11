"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";

import { requestAlumniActivation } from "@/lib/api";

export default function ActivatePage() {
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    const form = new FormData(event.currentTarget);

    try {
      await requestAlumniActivation(
        String(form.get("student_id")),
        String(form.get("email")),
      );
      setSubmitted(true);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not request activation.");
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f4f1e9] text-[#15342f]">
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-5 py-6 sm:px-8">
        <Link className="flex items-center gap-3 font-semibold" href="/">
          <span className="grid size-9 place-items-center rounded-full bg-[#174d42] text-xs text-white">
            AB
          </span>
          Alumni Bridges
        </Link>
        <Link className="text-sm font-semibold text-[#42625b]" href="/login">
          Sign in
        </Link>
      </header>

      <div className="mx-auto grid w-full max-w-5xl gap-12 px-5 py-16 sm:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-start lg:py-24">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#467066]">
            First-time access
          </p>
          <h1 className="display mt-4 text-5xl font-semibold leading-none tracking-[-0.04em]">
            Activate your alumni account.
          </h1>
          <p className="mt-5 max-w-md leading-7 text-[#647a74]">
            Confirm the student ID and email already held by your institution.
            We send a one-time activation link without revealing whether the
            details matched.
          </p>
        </div>

        <section className="rounded-3xl border border-[#c9d5cf] bg-white p-6 shadow-[0_24px_70px_rgba(30,62,55,0.08)] sm:p-8">
          {submitted ? (
            <div className="py-8">
              <div className="grid size-12 place-items-center rounded-full bg-[#e7eee8] text-xl text-[#174d42]">
                ✓
              </div>
              <h2 className="mt-6 text-2xl font-semibold">Check your email</h2>
              <p className="mt-3 leading-7 text-[#647a74]">
                If the details match an inactive account, an activation link
                has been sent. The link expires in one hour.
              </p>
              <button
                className="mt-7 text-sm font-semibold text-[#174d42] underline underline-offset-4"
                onClick={() => {
                  setSubmitted(false);
                  setSubmitting(false);
                }}
              >
                Try another email
              </button>
            </div>
          ) : (
            <form className="grid gap-5" onSubmit={handleSubmit}>
              <label className="grid gap-2 text-sm font-semibold">
                Student ID
                <input
                  autoComplete="username"
                  className="rounded-xl border border-[#b8c8c1] px-4 py-3 font-normal outline-none focus:border-[#2b7667] focus:ring-2 focus:ring-[#d5e5dc]"
                  inputMode="numeric"
                  maxLength={20}
                  name="student_id"
                  required
                />
              </label>
              <label className="grid gap-2 text-sm font-semibold">
                Institutional or alumni email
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
                className="mt-2 rounded-full bg-[#174d42] px-5 py-3.5 font-semibold text-white disabled:opacity-60"
                disabled={submitting}
                type="submit"
              >
                {submitting ? "Sending..." : "Send activation link"}
              </button>
            </form>
          )}
        </section>
      </div>
    </main>
  );
}
