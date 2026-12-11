"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

import {
  StaffAccount,
  StaffRole,
  createStaffAccount,
  updateStaffAccount,
} from "@/lib/api";

export function StaffForm({
  account,
  roles,
}: {
  account?: StaffAccount;
  roles: StaffRole[];
}) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    const form = new FormData(event.currentTarget);
    const body: Record<string, string | number> = {
      email: String(form.get("email")),
      first_name: String(form.get("first_name")),
      last_name: String(form.get("last_name")),
      role_id: Number(form.get("role_id")),
    };
    const password = String(form.get("password") ?? "");
    if (password) body.password = password;

    try {
      if (account) {
        await updateStaffAccount(account.id, body);
      } else {
        await createStaffAccount(body);
      }
      router.push("/admin/staff");
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not save account.");
      setSubmitting(false);
    }
  }

  return (
    <form className="mt-9 grid gap-6" onSubmit={handleSubmit}>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="First name" name="first_name" defaultValue={account?.first_name} />
        <Field label="Last name" name="last_name" defaultValue={account?.last_name} />
        <Field
          className="sm:col-span-2"
          defaultValue={account?.email}
          label="Email"
          name="email"
          type="email"
        />
        <label className="grid gap-2 text-sm font-semibold text-[#274a43]">
          Role
          <select
            className="rounded-xl border border-[#b8c8c1] bg-white px-4 py-3 font-normal outline-none focus:border-[#2b7667] focus:ring-2 focus:ring-[#d5e5dc]"
            defaultValue={account?.role_id ?? 2}
            name="role_id"
          >
            {roles.map((role) => (
              <option key={role.id} value={role.id}>
                {role.name}
              </option>
            ))}
          </select>
        </label>
        <Field
          autoComplete="new-password"
          hint={
            account
              ? "Leave blank to preserve the current password."
              : "Use at least 12 characters."
          }
          label={account ? "New password" : "Password"}
          minLength={account ? undefined : 12}
          name="password"
          type="password"
        />
      </div>

      {error && (
        <p className="rounded-xl bg-rose-50 p-4 text-sm text-rose-800" role="alert">
          {error}
        </p>
      )}
      <div className="flex justify-end gap-3 border-t border-[#d4ddd8] pt-6">
        <button
          className="rounded-full border border-[#b8c8c1] px-5 py-3 text-sm font-semibold"
          onClick={() => router.push("/admin/staff")}
          type="button"
        >
          Cancel
        </button>
        <button
          className="rounded-full bg-[#174d42] px-5 py-3 text-sm font-semibold text-white disabled:opacity-60"
          disabled={submitting}
          type="submit"
        >
          {submitting ? "Saving..." : account ? "Save changes" : "Create account"}
        </button>
      </div>
    </form>
  );
}

function Field({
  label,
  hint,
  className = "",
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  hint?: string;
  className?: string;
}) {
  return (
    <label className={`grid gap-2 text-sm font-semibold text-[#274a43] ${className}`}>
      {label}
      <input
        className="rounded-xl border border-[#b8c8c1] bg-white px-4 py-3 font-normal outline-none focus:border-[#2b7667] focus:ring-2 focus:ring-[#d5e5dc]"
        required={label === "Password" || !["New password"].includes(label)}
        {...props}
      />
      {hint && <span className="text-xs font-normal text-[#71827d]">{hint}</span>}
    </label>
  );
}
