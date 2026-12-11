"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import {
  AdminDashboard,
  adminSignOut,
  getAdminDashboard,
} from "@/lib/api";
import { useAuthStore } from "@/stores/auth-store";

export default function AdminPage() {
  const router = useRouter();
  const admin = useAuthStore((state) => state.admin);
  const hydrated = useAuthStore((state) => state.hydrated);
  const clearAdmin = useAuthStore((state) => state.clearAdmin);
  const [dashboard, setDashboard] = useState<AdminDashboard | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (hydrated && !admin) {
      router.replace("/admin/login");
      return;
    }
    if (!admin) return;

    getAdminDashboard()
      .then(setDashboard)
      .catch((cause) => {
        setError(cause instanceof Error ? cause.message : "Dashboard unavailable.");
      })
      .finally(() => setLoading(false));
  }, [admin, hydrated, router]);

  async function handleSignOut() {
    try {
      await adminSignOut();
      clearAdmin();
      router.replace("/admin/login");
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not sign out.");
    }
  }

  return (
    <main className="min-h-screen bg-[#f4f1e9] text-[#15342f]">
      <header className="border-b border-[#c9d5cf] bg-[#fffdf8]">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-5 py-5 sm:px-8 lg:px-10">
          <Link className="flex items-center gap-3 font-semibold" href="/">
            <span className="grid size-9 place-items-center rounded-full bg-[#174d42] text-xs text-white">
              AB
            </span>
            Alumni Bridges
            <span className="hidden rounded-full bg-[#e6ede7] px-3 py-1 text-xs text-[#3f6259] sm:inline">
              Staff
            </span>
          </Link>
          {admin && (
            <div className="flex items-center gap-4">
              <span className="hidden text-sm text-[#657a74] sm:inline">
                {admin.first_name} {admin.last_name}
              </span>
              <button
                className="text-sm font-semibold text-[#42645c] hover:text-[#174d42]"
                onClick={handleSignOut}
              >
                Sign out
              </button>
            </div>
          )}
        </div>
      </header>

      <div className="mx-auto w-full max-w-7xl px-5 py-14 sm:px-8 lg:px-10">
        {loading && (
          <div className="rounded-3xl border border-[#d3ddd8] bg-white p-10 text-[#657a74]">
            Loading staff workspace...
          </div>
        )}
        {error && (
          <div className="rounded-3xl border border-rose-200 bg-rose-50 p-8 text-rose-900" role="alert">
            {error}
          </div>
        )}
        {admin && dashboard && (
          <>
            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#467066]">
                  Operations overview
                </p>
                <h1 className="display mt-3 text-4xl font-semibold tracking-[-0.035em] sm:text-5xl">
                  Welcome, {admin.first_name}.
                </h1>
                <p className="mt-4 max-w-2xl leading-7 text-[#5e746e]">
                  A read-only view of the records currently available to the
                  modern platform.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link
                  className="inline-flex items-center justify-center rounded-full bg-[#174d42] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#103c34]"
                  href="/admin/alumni"
                >
                  Manage alumni
                </Link>
                <Link
                  className="inline-flex items-center justify-center rounded-full border border-[#adc1b8] bg-white px-5 py-3 text-sm font-semibold transition hover:border-[#174d42]"
                  href="/alumni"
                >
                  Public directory
                </Link>
              </div>
            </div>

            <section className="mt-12 grid gap-px overflow-hidden rounded-3xl border border-[#c9d5cf] bg-[#c9d5cf] sm:grid-cols-3">
              <Metric label="Alumni records" value={dashboard.alumni_count} />
              <Metric label="Staff accounts" value={dashboard.admin_count} />
              <Metric label="Donation records" value={dashboard.donation_count} />
            </section>

            <section className="mt-10 rounded-3xl border border-[#c9d5cf] bg-white">
              <div className="flex items-center justify-between border-b border-[#dce4df] px-6 py-5">
                <div>
                  <h2 className="text-lg font-semibold">Recent alumni records</h2>
                  <p className="mt-1 text-sm text-[#71827d]">
                    Latest records visible from the legacy database.
                  </p>
                </div>
                <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#71827d]">
                  Read only
                </span>
              </div>
              <div className="divide-y divide-[#e3e9e5]">
                {dashboard.recent_alumni.map((alumnus) => (
                  <div
                    className="grid gap-3 px-6 py-5 sm:grid-cols-[1.2fr_1fr_0.8fr] sm:items-center"
                    key={alumnus.id}
                  >
                    <div>
                      <p className="font-semibold">
                        {alumnus.first_name} {alumnus.last_name}
                      </p>
                      <p className="mt-1 text-sm text-[#71827d]">
                        {alumnus.email ?? "No email on file"}
                      </p>
                    </div>
                    <p className="text-sm text-[#4f6861]">
                      {alumnus.department ?? "Department unavailable"}
                    </p>
                    <p className="text-sm text-[#71827d] sm:text-right">
                      {alumnus.graduation_year ?? "Class unavailable"}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            <div className="mt-8 rounded-2xl border border-[#cfdbd3] bg-[#edf2e9] p-5 text-sm leading-6 text-[#506960]">
              The staff foundation is intentionally read-only. Alumni changes,
              reference-data editing, imports, donations, and moderation will
              enter the modern platform as individually authorized workflows.
            </div>
          </>
        )}
      </div>
    </main>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div className="bg-white p-7">
      <p className="text-sm font-medium text-[#71827d]">{label}</p>
      <p className="display mt-4 text-5xl font-semibold tracking-[-0.04em]">
        {value.toLocaleString()}
      </p>
    </div>
  );
}
