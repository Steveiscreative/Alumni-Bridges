"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { AdminShell } from "@/components/AdminShell";
import {
  StaffAccount,
  deleteStaffAccount,
  getStaffAccounts,
} from "@/lib/api";

export default function StaffPage() {
  return (
    <AdminShell>
      <StaffAccounts />
    </AdminShell>
  );
}

function StaffAccounts() {
  const [accounts, setAccounts] = useState<StaffAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<number | null>(null);

  useEffect(() => {
    getStaffAccounts()
      .then((result) => setAccounts(result.data))
      .catch((cause) =>
        setError(cause instanceof Error ? cause.message : "Staff accounts unavailable."),
      )
      .finally(() => setLoading(false));
  }, []);

  async function handleDelete(account: StaffAccount) {
    if (
      !window.confirm(
        `Delete the staff account for ${account.first_name} ${account.last_name}?`,
      )
    ) {
      return;
    }

    setDeleting(account.id);
    setError(null);
    try {
      await deleteStaffAccount(account.id);
      setAccounts((current) => current.filter((item) => item.id !== account.id));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not delete account.");
    } finally {
      setDeleting(null);
    }
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-12 sm:px-8 lg:px-10">
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#467066]">
            Access governance
          </p>
          <h1 className="display mt-3 text-4xl font-semibold tracking-[-0.035em]">
            Staff accounts
          </h1>
          <p className="mt-3 max-w-xl leading-7 text-[#647a74]">
            Control who can operate alumni data and who can administer other
            staff accounts.
          </p>
        </div>
        <Link
          className="inline-flex justify-center rounded-full bg-[#174d42] px-5 py-3 text-sm font-semibold text-white"
          href="/admin/staff/new"
        >
          Add staff account
        </Link>
      </div>

      <div className="mt-9 rounded-3xl border border-[#c9d5cf] bg-white">
        {error && (
          <p className="m-5 rounded-xl bg-rose-50 p-4 text-sm text-rose-800" role="alert">
            {error}
          </p>
        )}
        {loading && <p className="p-8 text-[#71827d]">Loading staff accounts...</p>}
        <div className="divide-y divide-[#e3e9e5]">
          {accounts.map((account) => (
            <div
              className="grid gap-4 px-6 py-5 sm:grid-cols-[1.2fr_1fr_auto] sm:items-center"
              key={account.id}
            >
              <div>
                <p className="font-semibold">
                  {account.first_name} {account.last_name}
                </p>
                <p className="mt-1 text-sm text-[#71827d]">{account.email}</p>
              </div>
              <span className="w-fit rounded-full bg-[#e7eee8] px-3 py-1 text-xs font-semibold text-[#45685f]">
                {account.role_name}
              </span>
              <div className="flex gap-2">
                <Link
                  className="rounded-full border border-[#b8c8c1] px-4 py-2 text-sm font-semibold"
                  href={`/admin/staff/${account.id}`}
                >
                  Edit
                </Link>
                <button
                  className="rounded-full border border-[#dfc1bd] px-4 py-2 text-sm font-semibold text-[#924a43] disabled:opacity-50"
                  disabled={deleting === account.id}
                  onClick={() => handleDelete(account)}
                >
                  {deleting === account.id ? "Deleting..." : "Delete"}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
      <p className="mt-6 text-sm leading-6 text-[#71827d]">
        Administrators can manage staff accounts. Staff can operate alumni
        records and reference data but cannot change account access.
      </p>
    </div>
  );
}
