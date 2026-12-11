"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

import {
  AdminAlumnus,
  createAdminAlumnus,
  updateAdminAlumnus,
} from "@/lib/api";

export function AlumniForm({
  alumnus,
  degrees,
  departments,
}: {
  alumnus?: AdminAlumnus;
  degrees: string[];
  departments: string[];
}) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    const form = new FormData(event.currentTarget);
    const payload = Object.fromEntries(
      [...form.entries()].map(([key, value]) => [
        key,
        value === "" ? null : String(value),
      ]),
    );

    try {
      if (alumnus) {
        await updateAdminAlumnus(alumnus.id, payload);
      } else {
        await createAdminAlumnus(payload);
      }
      router.push("/admin/alumni");
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not save record.");
      setSubmitting(false);
    }
  }

  return (
    <form className="mt-9 grid gap-7" onSubmit={handleSubmit}>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Student ID" name="student_id" defaultValue={alumnus?.student_id} required />
        <Field label="Email" name="email" type="email" defaultValue={alumnus?.email ?? ""} />
        <Field label="First name" name="first_name" defaultValue={alumnus?.first_name} required />
        <Field label="Last name" name="last_name" defaultValue={alumnus?.last_name} required />
        <Field label="Street" name="street" defaultValue={alumnus?.street ?? ""} className="sm:col-span-2" />
        <Field label="City" name="city" defaultValue={alumnus?.city ?? ""} />
        <Field label="State" name="state" defaultValue={alumnus?.state ?? ""} maxLength={2} />
        <Field label="ZIP / postal code" name="zip_code" defaultValue={alumnus?.zip_code ?? ""} />
        <Field label="Telephone" name="telephone" type="tel" defaultValue={alumnus?.telephone ?? ""} />
        <SelectField label="Degree" name="degree" value={alumnus?.degree ?? ""} options={degrees} />
        <SelectField label="Department" name="department" value={alumnus?.department ?? ""} options={departments} />
        <Field label="Graduation year" name="graduation_year" type="number" min={1900} max={2200} defaultValue={alumnus?.graduation_year ?? ""} />
      </div>

      {alumnus && (
        <p className="rounded-2xl bg-[#edf2e9] p-4 text-sm text-[#506960]">
          Credential status:{" "}
          <strong>{alumnus.has_credentials ? "Active" : "Not yet activated"}</strong>.
          Passwords are never displayed or edited here.
        </p>
      )}
      {error && (
        <p className="rounded-xl bg-rose-50 p-4 text-sm text-rose-800" role="alert">
          {error}
        </p>
      )}
      <div className="flex items-center justify-end gap-3 border-t border-[#d4ddd8] pt-6">
        <button
          className="rounded-full border border-[#b8c8c1] px-5 py-3 text-sm font-semibold"
          onClick={() => router.push("/admin/alumni")}
          type="button"
        >
          Cancel
        </button>
        <button
          className="rounded-full bg-[#174d42] px-5 py-3 text-sm font-semibold text-white disabled:opacity-60"
          disabled={submitting}
          type="submit"
        >
          {submitting ? "Saving..." : alumnus ? "Save changes" : "Create record"}
        </button>
      </div>
    </form>
  );
}

function Field({
  label,
  className = "",
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <label className={`grid gap-2 text-sm font-semibold text-[#274a43] ${className}`}>
      {label}
      <input
        className="rounded-xl border border-[#b8c8c1] bg-white px-4 py-3 font-normal outline-none focus:border-[#2b7667] focus:ring-2 focus:ring-[#d5e5dc]"
        {...props}
      />
    </label>
  );
}

function SelectField({
  label,
  name,
  options,
  value,
}: {
  label: string;
  name: string;
  options: string[];
  value: string;
}) {
  return (
    <label className="grid gap-2 text-sm font-semibold text-[#274a43]">
      {label}
      <select
        className="rounded-xl border border-[#b8c8c1] bg-white px-4 py-3 font-normal outline-none focus:border-[#2b7667] focus:ring-2 focus:ring-[#d5e5dc]"
        defaultValue={value}
        name={name}
      >
        <option value="">Not specified</option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  );
}
