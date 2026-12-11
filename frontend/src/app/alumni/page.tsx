import Link from "next/link";
import { Suspense } from "react";

import { getAlumniDirectory } from "@/lib/api";

type DirectorySearchParams = Promise<Record<string, string | string[] | undefined>>;

function valueOf(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

function initials(firstName: string, lastName: string): string {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`;
}

async function Directory({
  searchParams,
}: {
  searchParams: DirectorySearchParams;
}) {
  const params = await searchParams;
  const query = new URLSearchParams();

  for (const key of ["q", "department", "degree", "graduation_year", "page"]) {
    const value = valueOf(params[key]);
    if (value) query.set(key, value);
  }

  const result = await getAlumniDirectory(query);

  if (!result.available) {
    return (
      <div className="rounded-3xl border border-amber-200 bg-amber-50 p-8 text-amber-950">
        <h2 className="text-xl font-semibold">Directory unavailable</h2>
        <p className="mt-3 max-w-2xl leading-7">{result.message}</p>
      </div>
    );
  }

  const { directory } = result;
  const selectedDepartment = valueOf(params.department);
  const selectedDegree = valueOf(params.degree);
  const selectedYear = valueOf(params.graduation_year);
  const selectedQuery = valueOf(params.q);

  return (
    <>
      <form className="grid gap-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm lg:grid-cols-[1.4fr_1fr_1fr_0.7fr_auto]">
        <label className="grid gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
          Search
          <input
            className="rounded-xl border border-slate-300 px-4 py-3 text-sm font-normal normal-case tracking-normal text-slate-950 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
            defaultValue={selectedQuery}
            name="q"
            placeholder="First or last name"
          />
        </label>
        <FilterSelect
          label="Department"
          name="department"
          options={directory.filters.departments}
          value={selectedDepartment}
        />
        <FilterSelect
          label="Degree"
          name="degree"
          options={directory.filters.degrees}
          value={selectedDegree}
        />
        <FilterSelect
          label="Class year"
          name="graduation_year"
          options={directory.filters.graduation_years.map(String)}
          value={selectedYear}
        />
        <button className="self-end rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-teal-800">
          Apply
        </button>
      </form>

      <div className="mt-8 flex items-center justify-between">
        <p className="text-sm text-slate-500">
          <span className="font-semibold text-slate-900">
            {directory.meta.total}
          </span>{" "}
          alumni found
        </p>
        {(selectedQuery ||
          selectedDepartment ||
          selectedDegree ||
          selectedYear) && (
          <Link className="text-sm font-semibold text-teal-700" href="/alumni">
            Clear filters
          </Link>
        )}
      </div>

      {directory.data.length > 0 ? (
        <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {directory.data.map((alumnus) => (
            <Link
              className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
              key={alumnus.id}
              href={`/community/alumni/${alumnus.id}`}
            >
              <div className="flex items-start justify-between">
                <div className="grid size-12 place-items-center rounded-full bg-teal-50 font-semibold text-teal-800">
                  {initials(alumnus.first_name, alumnus.last_name)}
                </div>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                  Class of {alumnus.graduation_year ?? "—"}
                </span>
              </div>
              <h2 className="mt-7 text-xl font-semibold tracking-tight">
                {alumnus.first_name} {alumnus.last_name}
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                {alumnus.degree ?? "Degree unavailable"}
                <br />
                {alumnus.department ?? "Department unavailable"}
              </p>
              <div className="mt-6 border-t border-slate-100 pt-4 text-xs font-medium uppercase tracking-[0.12em] text-slate-400">
                {[alumnus.city, alumnus.state].filter(Boolean).join(", ") ||
                  "Location unavailable"}
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="mt-5 rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center text-slate-500">
          No alumni match these filters.
        </div>
      )}

      <Pagination
        currentPage={directory.meta.current_page}
        lastPage={directory.meta.last_page}
        query={query}
      />
    </>
  );
}

function FilterSelect({
  label,
  name,
  options,
  value,
}: {
  label: string;
  name: string;
  options: string[];
  value: string;
}) {
  return (
    <label className="grid gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
      {label}
      <select
        className="min-w-0 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-normal normal-case tracking-normal text-slate-950 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
        defaultValue={value}
        name={name}
      >
        <option value="">All</option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  );
}

function Pagination({
  currentPage,
  lastPage,
  query,
}: {
  currentPage: number;
  lastPage: number;
  query: URLSearchParams;
}) {
  if (lastPage <= 1) return null;

  const pageHref = (page: number) => {
    const next = new URLSearchParams(query);
    next.set("page", String(page));
    return `/alumni?${next}`;
  };

  return (
    <nav className="mt-8 flex items-center justify-center gap-3" aria-label="Directory pages">
      <Link
        aria-disabled={currentPage === 1}
        className={`rounded-full border px-4 py-2 text-sm font-medium ${
          currentPage === 1
            ? "pointer-events-none border-slate-200 text-slate-300"
            : "border-slate-300 bg-white text-slate-700 hover:border-slate-400"
        }`}
        href={pageHref(Math.max(1, currentPage - 1))}
      >
        Previous
      </Link>
      <span className="text-sm text-slate-500">
        Page {currentPage} of {lastPage}
      </span>
      <Link
        aria-disabled={currentPage === lastPage}
        className={`rounded-full border px-4 py-2 text-sm font-medium ${
          currentPage === lastPage
            ? "pointer-events-none border-slate-200 text-slate-300"
            : "border-slate-300 bg-white text-slate-700 hover:border-slate-400"
        }`}
        href={pageHref(Math.min(lastPage, currentPage + 1))}
      >
        Next
      </Link>
    </nav>
  );
}

export default function AlumniPage({
  searchParams,
}: {
  searchParams: DirectorySearchParams;
}) {
  return (
    <main className="min-h-screen bg-stone-100 text-slate-950">
      <nav className="mx-auto flex w-full max-w-7xl items-center justify-between px-6 py-8 lg:px-10">
        <Link
          className="flex items-center gap-3 font-semibold tracking-tight"
          href="/"
        >
          <span className="grid size-9 place-items-center rounded-full bg-teal-700 text-sm text-white">
            AB
          </span>
          Alumni Bridges
        </Link>
        <Link
          className="text-sm font-semibold text-slate-600 hover:text-teal-700"
          href="/"
        >
          Overview
        </Link>
      </nav>

      <section className="mx-auto w-full max-w-7xl px-6 pb-20 pt-10 lg:px-10">
        <div className="mb-10">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-teal-700">
            Alumni relationships
          </p>
          <h1 className="mt-4 text-4xl font-semibold tracking-[-0.04em] sm:text-5xl">
            Find your community.
          </h1>
          <p className="mt-4 max-w-2xl text-lg leading-8 text-slate-500">
            Search the existing alumni records by name, department, degree, or
            graduating class.
          </p>
        </div>

        <Suspense
          fallback={
            <div className="rounded-3xl border border-slate-200 bg-white p-10 text-slate-500">
              Loading alumni directory...
            </div>
          }
        >
          <Directory searchParams={searchParams} />
        </Suspense>
      </section>
    </main>
  );
}
