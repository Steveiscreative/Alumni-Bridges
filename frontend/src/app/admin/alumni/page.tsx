"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { AdminShell } from "@/components/AdminShell";
import { AdminAlumniList, getAdminAlumni } from "@/lib/api";

export default function AdminAlumniPage() {
  return (
    <AdminShell>
      <AlumniRecords />
    </AdminShell>
  );
}

function AlumniRecords() {
  const [result, setResult] = useState<AdminAlumniList | null>(null);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getAdminAlumni(query, page)
      .then(setResult)
      .catch((cause) =>
        setError(cause instanceof Error ? cause.message : "Records unavailable."),
      )
      .finally(() => setLoading(false));
  }, [query, page]);

  return (
    <div className="mx-auto w-full max-w-7xl px-5 py-12 sm:px-8 lg:px-10">
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#467066]">
            Records
          </p>
          <h1 className="display mt-3 text-4xl font-semibold tracking-[-0.035em]">
            Alumni management
          </h1>
          <p className="mt-3 text-[#647a74]">
            Search, add, and update alumni records.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            className="inline-flex justify-center rounded-full border border-[#adc1b8] bg-white px-5 py-3 text-sm font-semibold hover:border-[#174d42]"
            href="/admin/alumni/import"
          >
            Import CSV
          </Link>
          <Link
            className="inline-flex justify-center rounded-full bg-[#174d42] px-5 py-3 text-sm font-semibold text-white hover:bg-[#103c34]"
            href="/admin/alumni/new"
          >
            Add alumni record
          </Link>
        </div>
      </div>

      <div className="mt-9 rounded-3xl border border-[#c9d5cf] bg-white">
        <form
          className="flex gap-3 border-b border-[#dce4df] p-5"
          onSubmit={(event) => {
            event.preventDefault();
            setLoading(true);
            setError(null);
            setPage(1);
            const form = new FormData(event.currentTarget);
            setQuery(String(form.get("q") ?? ""));
          }}
        >
          <label className="sr-only" htmlFor="alumni-search">
            Search alumni records
          </label>
          <input
            className="min-w-0 flex-1 rounded-xl border border-[#b8c8c1] px-4 py-3 outline-none focus:border-[#2b7667] focus:ring-2 focus:ring-[#d5e5dc]"
            defaultValue={query}
            id="alumni-search"
            name="q"
            placeholder="Search name, email, or student ID"
          />
          <button className="rounded-xl bg-[#e7eee8] px-5 text-sm font-semibold">
            Search
          </button>
        </form>

        {error && (
          <p className="m-5 rounded-xl bg-rose-50 p-4 text-sm text-rose-800" role="alert">
            {error}
          </p>
        )}
        {loading && <p className="p-8 text-[#71827d]">Loading records...</p>}
        {!loading && result?.data.length === 0 && (
          <p className="p-12 text-center text-[#71827d]">
            No alumni match this search.
          </p>
        )}
        {!loading &&
          result?.data.map((alumnus) => (
            <Link
              className="grid gap-3 border-t border-[#e3e9e5] px-6 py-5 transition first:border-t-0 hover:bg-[#f7f9f5] sm:grid-cols-[1.3fr_1fr_0.7fr_auto] sm:items-center"
              href={`/admin/alumni/${alumnus.id}`}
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
                {alumnus.department ?? "No department"}
              </p>
              <p className="text-sm text-[#71827d]">
                {alumnus.graduation_year ?? "No class year"}
              </p>
              <span className="text-sm font-semibold text-[#174d42]">Edit</span>
            </Link>
          ))}

        {result && result.meta.last_page > 1 && (
          <div className="flex items-center justify-between border-t border-[#dce4df] p-5 text-sm">
            <button
              className="rounded-full border px-4 py-2 disabled:opacity-40"
              disabled={page === 1}
              onClick={() => {
                setLoading(true);
                setPage((value) => Math.max(1, value - 1));
              }}
            >
              Previous
            </button>
            <span className="text-[#71827d]">
              Page {result.meta.current_page} of {result.meta.last_page}
            </span>
            <button
              className="rounded-full border px-4 py-2 disabled:opacity-40"
              disabled={page === result.meta.last_page}
              onClick={() => {
                setLoading(true);
                setPage((value) => Math.min(result.meta.last_page, value + 1))
              }}
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
