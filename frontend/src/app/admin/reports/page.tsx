"use client";

import { useEffect, useState } from "react";

import { AdminShell } from "@/components/AdminShell";
import {
  GivingReport,
  getGivingReport,
  getGivingReportExportUrl,
} from "@/lib/api";

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

export default function ReportsPage() {
  return (
    <AdminShell>
      <GivingReports />
    </AdminShell>
  );
}

function GivingReports() {
  const [report, setReport] = useState<GivingReport | null>(null);
  const [year, setYear] = useState<number | undefined>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getGivingReport(year)
      .then(setReport)
      .catch((cause) =>
        setError(cause instanceof Error ? cause.message : "Reports unavailable."),
      )
      .finally(() => setLoading(false));
  }, [year]);

  return (
    <div className="mx-auto w-full max-w-7xl px-5 py-12 sm:px-8 lg:px-10">
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#467066]">
            Advancement
          </p>
          <h1 className="display mt-3 text-4xl font-semibold tracking-[-0.035em] sm:text-5xl">
            Giving report
          </h1>
          <p className="mt-3 max-w-2xl leading-7 text-[#647a74]">
            A clear view of annual gifts, donor participation, and the
            institutional groups behind the total.
          </p>
        </div>
        <div className="flex items-end gap-3">
          <label className="grid gap-2 text-sm font-semibold text-[#274a43]">
            Report year
            <select
              className="min-w-32 rounded-xl border border-[#b8c8c1] bg-white px-4 py-3 font-normal outline-none focus:border-[#2b7667] focus:ring-2 focus:ring-[#d5e5dc]"
              onChange={(event) => {
                setLoading(true);
                setYear(Number(event.target.value));
              }}
              value={year ?? report?.year ?? ""}
            >
              {report?.options.years.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
          </label>
          {report && (
            <a
              className="rounded-xl border border-[#b8c8c1] bg-white px-4 py-3 text-sm font-semibold transition hover:border-[#174d42]"
              href={getGivingReportExportUrl(report.year)}
            >
              Export CSV
            </a>
          )}
        </div>
      </div>

      {loading && <p className="mt-10 text-[#71827d]">Loading report...</p>}
      {error && (
        <p className="mt-10 rounded-xl bg-rose-50 p-4 text-sm text-rose-800" role="alert">
          {error}
        </p>
      )}
      {report && !loading && (
        <>
          <section className="mt-10 grid gap-px overflow-hidden rounded-3xl border border-[#c9d5cf] bg-[#c9d5cf] sm:grid-cols-2 lg:grid-cols-4">
            <Metric label="Total giving" value={money.format(Number(report.summary.total_amount))} />
            <Metric label="Gifts" value={report.summary.donation_count.toLocaleString()} />
            <Metric label="Donors" value={report.summary.donor_count.toLocaleString()} />
            <Metric label="Average gift" value={money.format(Number(report.summary.average_gift))} />
          </section>

          <section className="mt-8 rounded-3xl border border-[#c9d5cf] bg-white p-6 sm:p-8">
            <h2 className="text-xl font-semibold">Monthly giving</h2>
            <p className="mt-2 text-sm text-[#71827d]">
              Total gifts received in {report.year}.
            </p>
            <div className="mt-8 grid grid-cols-12 items-end gap-2 sm:gap-3">
              {report.monthly.map((month) => (
                <MonthlyBar
                  key={month.month}
                  label={month.label}
                  total={Number(month.total)}
                  max={Math.max(
                    1,
                    ...report.monthly.map((value) => Number(value.total)),
                  )}
                />
              ))}
            </div>
          </section>

          <div className="mt-8 grid gap-8 lg:grid-cols-2">
            <ReportGroup title="By payment type" items={report.by_payment_type} />
            <ReportGroup title="By department" items={report.by_department} />
            <ReportGroup title="By graduating class" items={report.by_class} />
            <section className="rounded-3xl border border-[#c9d5cf] bg-white p-6 sm:p-8">
              <h2 className="text-xl font-semibold">Top donors</h2>
              <div className="mt-6 divide-y divide-[#e3e9e5]">
                {report.top_donors.length === 0 && (
                  <p className="py-6 text-sm text-[#71827d]">No donors for this year.</p>
                )}
                {report.top_donors.map((donor, index) => (
                  <div
                    className="grid grid-cols-[auto_1fr_auto] items-center gap-4 py-4"
                    key={donor.student_id}
                  >
                    <span className="grid size-8 place-items-center rounded-full bg-[#e7eee8] text-xs font-semibold text-[#45685f]">
                      {index + 1}
                    </span>
                    <div>
                      <p className="font-semibold">{donor.name}</p>
                      <p className="mt-1 text-xs text-[#71827d]">
                        {donor.gift_count} {donor.gift_count === 1 ? "gift" : "gifts"}
                      </p>
                    </div>
                    <p className="font-semibold">
                      {money.format(Number(donor.total))}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </>
      )}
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

function MonthlyBar({
  label,
  total,
  max,
}: {
  label: string;
  total: number;
  max: number;
}) {
  const percent = Math.max(2, (total / max) * 100);

  return (
    <div className="flex h-56 min-w-0 flex-col justify-end gap-3">
      <div
        aria-label={`${label}: ${money.format(total)}`}
        className="relative w-full rounded-t-lg bg-[#b9d0bd] transition-[height] duration-500"
        role="img"
        style={{ height: `${percent}%` }}
        title={money.format(total)}
      />
      <span className="truncate text-center text-[10px] font-semibold text-[#71827d] sm:text-xs">
        {label}
      </span>
    </div>
  );
}

function ReportGroup({
  title,
  items,
}: {
  title: string;
  items: GivingReport["by_department"];
}) {
  const max = Math.max(1, ...items.map((item) => Number(item.total)));

  return (
    <section className="rounded-3xl border border-[#c9d5cf] bg-white p-6 sm:p-8">
      <h2 className="text-xl font-semibold">{title}</h2>
      <div className="mt-6 grid gap-5">
        {items.length === 0 && (
          <p className="text-sm text-[#71827d]">No giving data for this year.</p>
        )}
        {items.map((item) => (
          <div key={item.label}>
            <div className="flex items-center justify-between gap-4 text-sm">
              <span className="font-medium">{item.label}</span>
              <span className="font-semibold">
                {money.format(Number(item.total))}
              </span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#e7eee8]">
              <div
                className="h-full rounded-full bg-[#4f806f]"
                style={{ width: `${(Number(item.total) / max) * 100}%` }}
              />
            </div>
            <p className="mt-1 text-xs text-[#71827d]">
              {item.count} {item.count === 1 ? "gift" : "gifts"}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
