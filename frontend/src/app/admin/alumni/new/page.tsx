"use client";

import { useEffect, useState } from "react";

import { AdminShell } from "@/components/AdminShell";
import { AlumniForm } from "@/components/AlumniForm";
import { getAdminAlumni } from "@/lib/api";

export default function NewAlumniPage() {
  return (
    <AdminShell>
      <NewAlumniForm />
    </AdminShell>
  );
}

function NewAlumniForm() {
  const [options, setOptions] = useState<{ degrees: string[]; departments: string[] } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getAdminAlumni()
      .then((result) => setOptions(result.options))
      .catch((cause) => setError(cause instanceof Error ? cause.message : "Options unavailable."));
  }, []);

  return (
    <div className="mx-auto max-w-4xl px-5 py-12 sm:px-8">
      <h1 className="display text-4xl font-semibold tracking-[-0.035em]">Add alumni record</h1>
      <p className="mt-3 text-[#647a74]">
        Create a record without setting a password. Activation remains a separate
        identity workflow.
      </p>
      {error && <p className="mt-6 text-sm text-rose-800" role="alert">{error}</p>}
      {options && <AlumniForm degrees={options.degrees} departments={options.departments} />}
    </div>
  );
}
