"use client";

import { useEffect, useState } from "react";

import { AdminShell } from "@/components/AdminShell";
import { StaffForm } from "@/components/StaffForm";
import { StaffRole, getStaffAccounts } from "@/lib/api";

export default function NewStaffPage() {
  return (
    <AdminShell>
      <NewStaff />
    </AdminShell>
  );
}

function NewStaff() {
  const [roles, setRoles] = useState<StaffRole[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getStaffAccounts()
      .then((result) => setRoles(result.roles))
      .catch((cause) => setError(cause instanceof Error ? cause.message : "Roles unavailable."));
  }, []);

  return (
    <div className="mx-auto max-w-3xl px-5 py-12 sm:px-8">
      <h1 className="display text-4xl font-semibold tracking-[-0.035em]">
        Add staff account
      </h1>
      <p className="mt-3 leading-7 text-[#647a74]">
        Create a staff or administrator account with a securely hashed password.
      </p>
      {error && <p className="mt-6 text-sm text-rose-800" role="alert">{error}</p>}
      {roles.length > 0 && <StaffForm roles={roles} />}
    </div>
  );
}
