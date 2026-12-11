"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

import { AdminShell } from "@/components/AdminShell";
import { AlumniForm } from "@/components/AlumniForm";
import { AdminAlumnus, getAdminAlumnus } from "@/lib/api";

export default function EditAlumniPage() {
  return (
    <AdminShell>
      <EditAlumni />
    </AdminShell>
  );
}

function EditAlumni() {
  const params = useParams<{ id: string }>();
  const [record, setRecord] = useState<{
    data: AdminAlumnus;
    options: { degrees: string[]; departments: string[] };
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getAdminAlumnus(Number(params.id))
      .then(setRecord)
      .catch((cause) => setError(cause instanceof Error ? cause.message : "Record unavailable."));
  }, [params.id]);

  return (
    <div className="mx-auto max-w-4xl px-5 py-12 sm:px-8">
      <h1 className="display text-4xl font-semibold tracking-[-0.035em]">Edit alumni record</h1>
      <p className="mt-3 text-[#647a74]">
        Changes update the same legacy record consumed by existing workflows.
      </p>
      {error && <p className="mt-6 text-sm text-rose-800" role="alert">{error}</p>}
      {record && (
        <AlumniForm
          alumnus={record.data}
          degrees={record.options.degrees}
          departments={record.options.departments}
        />
      )}
    </div>
  );
}
