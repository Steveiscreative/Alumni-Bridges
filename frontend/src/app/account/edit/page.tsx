"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";

import {
  AlumniAccountProfile,
  getAlumniAccount,
  updateAlumniAccount,
  updateAlumniPassword,
} from "@/lib/api";
import { useAuthStore } from "@/stores/auth-store";

export default function EditAccountPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<AlumniAccountProfile | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [profileSaving, setProfileSaving] = useState(false);
  const [passwordSaving, setPasswordSaving] = useState(false);
  const clearAlumni = useAuthStore((state) => state.clearAlumni);

  useEffect(() => {
    getAlumniAccount()
      .then(setProfile)
      .catch((cause) => {
        if (cause instanceof Error && cause.message.includes("Unauthenticated")) {
          router.replace("/login");
          return;
        }
        setError(cause instanceof Error ? cause.message : "Account unavailable.");
      });
  }, [router]);

  async function handleProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setProfileSaving(true);
    setError(null);
    setSaved(false);
    const form = new FormData(event.currentTarget);
    const body = Object.fromEntries(
      [...form.entries()].map(([key, value]) => [
        key,
        value === "" ? null : String(value),
      ]),
    );

    try {
      setProfile(await updateAlumniAccount(body));
      setSaved(true);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not save profile.");
    } finally {
      setProfileSaving(false);
    }
  }

  async function handlePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPasswordSaving(true);
    setError(null);
    const form = new FormData(event.currentTarget);

    try {
      await updateAlumniPassword({
        current_password: String(form.get("current_password")),
        password: String(form.get("password")),
        password_confirmation: String(form.get("password_confirmation")),
      });
      clearAlumni();
      router.replace("/login");
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not update password.");
      setPasswordSaving(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f4f1e9] text-[#15342f]">
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-5 py-6 sm:px-8">
        <Link className="font-semibold" href="/account">
          Alumni Bridges
        </Link>
        <Link className="text-sm font-semibold text-[#42625b]" href="/account">
          Back to account
        </Link>
      </header>

      <div className="mx-auto w-full max-w-5xl px-5 py-10 sm:px-8">
        <h1 className="display text-4xl font-semibold tracking-[-0.035em] sm:text-5xl">
          Account details
        </h1>
        <p className="mt-4 max-w-2xl leading-7 text-[#647a74]">
          Update your personal contact and social details. Student ID,
          education, and access role are managed by institution staff.
        </p>

        {error && (
          <p className="mt-8 rounded-xl bg-rose-50 p-4 text-sm text-rose-800" role="alert">
            {error}
          </p>
        )}
        {saved && (
          <p className="mt-8 rounded-xl bg-[#e8f1e5] p-4 text-sm text-[#245147]" role="status">
            Account details saved.
          </p>
        )}
        {!profile && !error && (
          <p className="mt-10 text-[#71827d]">Loading account details...</p>
        )}

        {profile && (
          <div className="mt-10 grid gap-8">
            <form
              className="rounded-3xl border border-[#c9d5cf] bg-white p-6 sm:p-8"
              onSubmit={handleProfile}
            >
              <h2 className="text-xl font-semibold">Contact and social details</h2>
              <div className="mt-7 grid gap-5 sm:grid-cols-2">
                <Field label="Student ID" name="student_id" value={profile.student_id} readOnly />
                <Field label="Email" name="email" type="email" defaultValue={profile.email ?? ""} />
                <Field label="First name" name="first_name" defaultValue={profile.first_name} required />
                <Field label="Last name" name="last_name" defaultValue={profile.last_name} required />
                <Field className="sm:col-span-2" label="Street" name="street" defaultValue={profile.street ?? ""} />
                <Field label="City" name="city" defaultValue={profile.city ?? ""} />
                <Field label="State" name="state" maxLength={2} defaultValue={profile.state ?? ""} />
                <Field label="ZIP / postal code" name="zip_code" defaultValue={profile.zip_code ?? ""} />
                <Field label="Telephone" name="telephone" type="tel" defaultValue={profile.telephone ?? ""} />
                <Field label="Twitter" name="twitter" defaultValue={profile.social_media.twitter ?? ""} />
                <Field label="Facebook" name="facebook" defaultValue={profile.social_media.facebook ?? ""} />
                <Field label="LinkedIn" name="linkedin" defaultValue={profile.social_media.linkedin ?? ""} />
              </div>
              <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-[#dce4df] pt-6">
                <p className="text-sm text-[#71827d]">
                  {profile.degree ?? "Degree not listed"} ·{" "}
                  {profile.department ?? "Department not listed"}
                  {profile.graduation_year ? ` · ${profile.graduation_year}` : ""}
                </p>
                <button
                  className="rounded-full bg-[#174d42] px-5 py-3 text-sm font-semibold text-white disabled:opacity-60"
                  disabled={profileSaving}
                  type="submit"
                >
                  {profileSaving ? "Saving..." : "Save account details"}
                </button>
              </div>
            </form>

            <form
              className="rounded-3xl border border-[#c9d5cf] bg-white p-6 sm:p-8"
              onSubmit={handlePassword}
            >
              <h2 className="text-xl font-semibold">Change password</h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-[#71827d]">
                Use at least 12 characters with letters and numbers. A successful
                change signs you out and requires a fresh session.
              </p>
              <div className="mt-7 grid gap-5 sm:grid-cols-3">
                <Field
                  autoComplete="current-password"
                  label="Current password"
                  name="current_password"
                  required
                  type="password"
                />
                <Field
                  autoComplete="new-password"
                  label="New password"
                  minLength={12}
                  name="password"
                  required
                  type="password"
                />
                <Field
                  autoComplete="new-password"
                  label="Confirm password"
                  minLength={12}
                  name="password_confirmation"
                  required
                  type="password"
                />
              </div>
              <div className="mt-7 flex justify-end border-t border-[#dce4df] pt-6">
                <button
                  className="rounded-full bg-[#173f37] px-5 py-3 text-sm font-semibold text-white disabled:opacity-60"
                  disabled={passwordSaving}
                  type="submit"
                >
                  {passwordSaving ? "Updating..." : "Update password"}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </main>
  );
}

function Field({
  label,
  className = "",
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <label className={`grid gap-2 text-sm font-semibold ${className}`}>
      {label}
      <input
        className="rounded-xl border border-[#b8c8c1] bg-white px-4 py-3 font-normal outline-none focus:border-[#2b7667] focus:ring-2 focus:ring-[#d5e5dc] read-only:bg-[#f1f4ee]"
        {...props}
      />
    </label>
  );
}
