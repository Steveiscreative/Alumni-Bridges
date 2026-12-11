"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

import { AdminShell } from "@/components/AdminShell";
import { StaffForm } from "@/components/StaffForm";
import { StaffAccount, StaffRole, getStaffAccount } from "@/lib/api";

export default function EditStaffPage() {
  return (
    <AdminShell>
      <EditStaff />
    </AdminShell>
  );
}

function EditStaff() {
  const params = useParams<{ id: string }>();
  const [account, setAccount] = useState<StaffAccount | null>(null);
  const [roles, setRoles] = useState<StaffRole[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getStaffAccount(Number(params.id))
      .then((result) => {
        setAccount(result.data);
        setRoles(result.roles);
      })
      .catch((cause) => setError(cause instanceof Error ? cause.message : "Account unavailable."));
  }, [params.id]);

  return (
    <div className="mx-auto max-w-3xl px-5 py-12 sm:px-8">
      <h1 className="display text-4xl font-semibold tracking-[-0.035em]">
        Edit staff account
      </h1>
      <p className="mt-3 leading-7 text-[#647a74]">
        Update access, contact details, or rotate the account password.
      </p>
      {error && <p className="mt-6 text-sm text-rose-800" role="alert">{error}</p>}
      {account && <StaffForm account={account} roles={roles} />}
    </div>
  );
}
