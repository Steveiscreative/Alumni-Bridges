"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";

import { AdminShell } from "@/components/AdminShell";
import { DonationList, getDonations } from "@/lib/api";

export default function DonationsPage() {
  return (
    <AdminShell>
      <Donations />
    </AdminShell>
  );
}

function Donations() {
  const [result, setResult] = useState<DonationList | null>(null);
  const [query, setQuery] = useState("");
  const [year, setYear] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getDonations({ query, year, page })
      .then(setResult)
      .catch((cause) =>
        setError(cause instanceof Error ? cause.message : "Giving records unavailable."),
      )
      .finally(() => setLoading(false));
  }, [query, year, page]);

  function handleFilter(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setLoading(true);
    setError(null);
    setPage(1);
    setQuery(String(form.get("q") ?? ""));
    setYear(String(form.get("year") ?? ""));
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-5 py-12 sm:px-8 lg:px-10">
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#467066]">
            Giving
          </p>
          <h1 className="display mt-3 text-4xl font-semibold tracking-[-0.035em]">
            Donation records
          </h1>
          <p className="mt-3 max-w-2xl leading-7 text-[#647a74]">
            Record gifts against alumni and review giving across the institution.
          </p>
        </div>
        <Link
          className="inline-flex justify-center rounded-full bg-[#174d42] px-5 py-3 text-sm font-semibold text-white"
          href="/admin/donations/new"
        >
          Record donation
        </Link>
      </div>

      <section className="mt-10 grid gap-px overflow-hidden rounded-3xl border border-[#c9d5cf] bg-[#c9d5cf] sm:grid-cols-2">
        <Metric
          label="Gifts in view"
          value={String(result?.summary.donation_count ?? 0)}
        />
        <Metric
          label="Total in view"
          value={new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: "USD",
          }).format(Number(result?.summary.total_amount ?? 0))}
        />
      </section>

      <form
        className="mt-7 grid gap-3 rounded-3xl border border-[#c9d5cf] bg-white p-5 sm:grid-cols-[1fr_auto_auto]"
        onSubmit={handleFilter}
      >
        <label className="sr-only" htmlFor="giving-search">
          Search donor
        </label>
        <input
          className="min-w-0 rounded-xl border border-[#b8c8c1] px-4 py-3 outline-none focus:border-[#2b7667] focus:ring-2 focus:ring-[#d5e5dc]"
          defaultValue={query}
          id="giving-search"
          name="q"
          placeholder="Search donor name or student ID"
        />
        <label className="sr-only" htmlFor="giving-year">
          Giving year
        </label>
        <select
          className="rounded-xl border border-[#b8c8c1] bg-white px-4 py-3 outline-none focus:border-[#2b7667] focus:ring-2 focus:ring-[#d5e5dc]"
          defaultValue={year}
          id="giving-year"
          name="year"
        >
          <option value="">All years</option>
          {result?.options.years.map((value) => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
        </select>
        <button className="rounded-xl bg-[#e7eee8] px-5 py-3 text-sm font-semibold">
          Apply
        </button>
      </form>

      <section className="mt-7 rounded-3xl border border-[#c9d5cf] bg-white">
        {loading && <p className="p-8 text-[#71827d]">Loading giving records...</p>}
        {error && (
          <p className="m-5 rounded-xl bg-rose-50 p-4 text-sm text-rose-800" role="alert">
            {error}
          </p>
        )}
        {!loading && result?.data.length === 0 && (
          <div className="p-12 text-center">
            <p className="font-semibold">No donation records found.</p>
            <p className="mt-2 text-sm text-[#71827d]">
              Adjust the filters or record the first gift.
            </p>
          </div>
        )}
        {!loading &&
          result?.data.map((donation) => (
            <div
              className="grid gap-3 border-t border-[#e3e9e5] px-6 py-5 first:border-t-0 sm:grid-cols-[1.1fr_0.8fr_0.8fr_0.7fr] sm:items-center"
              key={donation.id}
            >
              <div>
                <p className="font-semibold">
                  {donation.first_name} {donation.last_name}
                </p>
                <p className="mt-1 text-sm text-[#71827d]">
                  Student {donation.student_id}
                </p>
              </div>
              <p className="text-sm text-[#4f6861]">{donation.payment_type}</p>
              <p className="text-sm text-[#71827d]">
                {new Date(`${donation.date_donated}T00:00:00`).toLocaleDateString()}
              </p>
              <p className="font-semibold sm:text-right">
                {new Intl.NumberFormat("en-US", {
                  style: "currency",
                  currency: "USD",
                }).format(Number(donation.donation_amount))}
              </p>
            </div>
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
                setPage((value) => Math.min(result.meta.last_page, value + 1));
              }}
            >
              Next
            </button>
          </div>
        )}
      </section>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-white p-7">
      <p className="text-sm text-[#71827d]">{label}</p>
      <p className="display mt-3 text-4xl font-semibold tracking-[-0.035em]">
        {value}
      </p>
    </div>
  );
}
