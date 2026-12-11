"use client";

import Link from "next/link";
import { ChangeEvent, useState } from "react";

import { AdminShell } from "@/components/AdminShell";
import {
  AlumniImportPreview,
  importAlumni,
  previewAlumniImport,
} from "@/lib/api";

const requiredColumns = [
  "student_id",
  "first_name",
  "last_name",
];

const optionalColumns = [
  "street",
  "city",
  "state",
  "zip_code",
  "email",
  "telephone",
  "degree",
  "department",
  "graduation_year",
];

export default function AlumniImportPage() {
  return (
    <AdminShell>
      <ImportAlumni />
    </AdminShell>
  );
}

function ImportAlumni() {
  const [preview, setPreview] = useState<AlumniImportPreview | null>(null);
  const [loading, setLoading] = useState(false);
  const [importing, setImporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [created, setCreated] = useState<number | null>(null);

  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setLoading(true);
    setError(null);
    setPreview(null);
    setCreated(null);
    try {
      setPreview(await previewAlumniImport(file));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not preview file.");
    } finally {
      setLoading(false);
    }
  }

  async function handleImport() {
    if (!preview || preview.invalid_rows > 0) return;

    setImporting(true);
    setError(null);
    try {
      const count = await importAlumni(preview.rows.map((row) => row.data));
      setCreated(count);
      setPreview(null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not import records.");
    } finally {
      setImporting(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-12 sm:px-8 lg:px-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#467066]">
            Records
          </p>
          <h1 className="display mt-3 text-4xl font-semibold tracking-[-0.035em]">
            Import alumni CSV
          </h1>
          <p className="mt-3 max-w-2xl leading-7 text-[#647a74]">
            Preview and validate the entire batch before any records are written.
            Imports are limited to 500 rows and never set or replace passwords.
          </p>
        </div>
        <Link
          className="rounded-full border border-[#b8c8c1] px-5 py-3 text-sm font-semibold"
          href="/admin/alumni"
        >
          Back to records
        </Link>
      </div>

      <div className="mt-9 grid gap-6 lg:grid-cols-[0.65fr_1.35fr]">
        <aside className="h-fit rounded-3xl border border-[#c9d5cf] bg-white p-6">
          <h2 className="font-semibold">CSV format</h2>
          <p className="mt-3 text-sm leading-6 text-[#71827d]">
            The first row must contain unique column headers. Standard
            comma-separated CSV is supported.
          </p>
          <div className="mt-5">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#71827d]">
              Required
            </p>
            <p className="mt-2 text-sm leading-6">
              {requiredColumns.join(", ")}
            </p>
          </div>
          <div className="mt-5">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#71827d]">
              Optional
            </p>
            <p className="mt-2 text-sm leading-6">
              {optionalColumns.join(", ")}
            </p>
          </div>
          <p className="mt-5 text-xs leading-5 text-[#71827d]">
            The legacy `address` header is accepted as `street`.
          </p>
        </aside>

        <section className="rounded-3xl border border-[#c9d5cf] bg-white">
          <div className="border-b border-[#dce4df] p-6">
            <label
              className="grid cursor-pointer place-items-center rounded-2xl border border-dashed border-[#a7bcb3] bg-[#f7f9f5] px-6 py-12 text-center transition hover:border-[#174d42] hover:bg-[#f0f5ed]"
              htmlFor="alumni-csv"
            >
              <span className="font-semibold">Choose a CSV file</span>
              <span className="mt-2 text-sm text-[#71827d]">
                Maximum 2 MB and 500 records
              </span>
              <input
                accept=".csv,text/csv,text/plain"
                className="sr-only"
                id="alumni-csv"
                onChange={handleFile}
                type="file"
              />
            </label>
          </div>

          {loading && <p className="p-8 text-[#71827d]">Validating file...</p>}
          {error && (
            <p className="m-6 rounded-xl bg-rose-50 p-4 text-sm text-rose-800" role="alert">
              {error}
            </p>
          )}
          {created !== null && (
            <div className="m-6 rounded-2xl bg-[#e8f1e5] p-6 text-[#245147]">
              <p className="font-semibold">Import complete</p>
              <p className="mt-1 text-sm">
                {created} alumni records were created. No passwords were set.
              </p>
            </div>
          )}

          {preview && (
            <div>
              <div className="grid gap-px bg-[#dce4df] sm:grid-cols-3">
                <ImportMetric label="Rows found" value={preview.rows.length} />
                <ImportMetric label="Valid rows" value={preview.valid_rows} />
                <ImportMetric
                  label="Rows to fix"
                  value={preview.invalid_rows}
                  warning={preview.invalid_rows > 0}
                />
              </div>

              <div className="max-h-[32rem] overflow-auto divide-y divide-[#e3e9e5]">
                {preview.rows.map((row) => {
                  const errors = Object.values(row.errors).flat();
                  return (
                    <div className="grid gap-3 px-6 py-4 sm:grid-cols-[0.35fr_1fr]" key={row.row}>
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#71827d]">
                          CSV row {row.row}
                        </p>
                        <p className="mt-1 font-semibold">
                          {String(row.data.first_name ?? "Unknown")}{" "}
                          {String(row.data.last_name ?? "")}
                        </p>
                      </div>
                      {errors.length > 0 ? (
                        <ul className="grid gap-1 text-sm text-rose-700">
                          {errors.map((message, index) => (
                            <li key={`${row.row}-${index}`}>{message}</li>
                          ))}
                        </ul>
                      ) : (
                        <p className="text-sm text-[#3f6b5d]">
                          Ready to import
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-col gap-3 border-t border-[#dce4df] p-6 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-[#71827d]">
                  {preview.invalid_rows > 0
                    ? "Correct every row and upload the file again before importing."
                    : "The entire batch will be written atomically."}
                </p>
                <button
                  className="rounded-full bg-[#174d42] px-5 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40"
                  disabled={preview.invalid_rows > 0 || importing}
                  onClick={handleImport}
                >
                  {importing
                    ? "Importing..."
                    : `Import ${preview.valid_rows} records`}
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function ImportMetric({
  label,
  value,
  warning = false,
}: {
  label: string;
  value: number;
  warning?: boolean;
}) {
  return (
    <div className="bg-white p-5">
      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#71827d]">
        {label}
      </p>
      <p className={`mt-2 text-3xl font-semibold ${warning ? "text-rose-700" : ""}`}>
        {value}
      </p>
    </div>
  );
}
