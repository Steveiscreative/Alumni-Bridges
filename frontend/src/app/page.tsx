import Link from "next/link";
import { Suspense } from "react";

import { getApiHealth } from "@/lib/api";

const domains = [
  {
    number: "01",
    title: "Alumni directory",
    description: "Profiles, education history, search, and social connections.",
  },
  {
    number: "02",
    title: "Giving",
    description: "Donations, payment types, engagement, and reporting.",
  },
  {
    number: "03",
    title: "Administration",
    description: "Role-based operations for records, taxonomy, and imports.",
  },
];

async function PlatformStatus() {
  const health = await getApiHealth();

  return (
    <aside className="self-end rounded-3xl bg-slate-950 p-7 text-white shadow-2xl shadow-slate-900/10">
      <div className="flex items-center justify-between border-b border-white/15 pb-5">
        <span className="text-sm text-slate-300">Platform API</span>
        <span
          className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium ${
            health.status === "ok"
              ? "bg-emerald-400/15 text-emerald-300"
              : "bg-amber-400/15 text-amber-200"
          }`}
        >
          <span
            className={`size-2 rounded-full ${
              health.status === "ok" ? "bg-emerald-400" : "bg-amber-300"
            }`}
          />
          {health.status === "ok" ? "Connected" : "Not running"}
        </span>
      </div>
      <div className="pt-6">
        <p className="text-sm text-slate-400">Service</p>
        <p className="mt-1 text-2xl font-medium">{health.service}</p>
        <p className="mt-5 text-sm leading-6 text-slate-400">
          {health.status === "ok"
            ? `API v${health.version} is ready for incremental domain migration.`
            : "Start the Laravel server on port 8000 to connect this frontend."}
        </p>
      </div>
    </aside>
  );
}

export default function Home() {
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
        <div className="flex items-center gap-4">
          <Link className="text-sm font-semibold text-slate-600" href="/login">
            Sign in
          </Link>
          <span className="rounded-full border border-slate-300 bg-white/70 px-4 py-2 text-xs font-medium uppercase tracking-[0.16em]">
            Modernization foundation
          </span>
        </div>
      </nav>

      <section className="mx-auto grid w-full max-w-7xl gap-12 px-6 pb-20 pt-16 lg:grid-cols-[1.25fr_0.75fr] lg:px-10 lg:pt-24">
        <div>
          <p className="mb-6 text-sm font-semibold uppercase tracking-[0.2em] text-teal-700">
            Built to preserve the people behind the data
          </p>
          <h1 className="max-w-4xl text-5xl font-semibold leading-[1.04] tracking-[-0.04em] sm:text-6xl lg:text-7xl">
            A connected future for alumni relationships.
          </h1>
          <p className="mt-8 max-w-2xl text-lg leading-8 text-slate-600">
            A Laravel API and Next.js platform designed to replace the legacy
            experience one domain at a time, while retaining the existing
            records and workflows that matter.
          </p>
        </div>

        <Suspense
          fallback={
            <aside className="self-end rounded-3xl bg-slate-950 p-7 text-white shadow-2xl shadow-slate-900/10">
              <p className="text-sm text-slate-300">Checking Platform API...</p>
            </aside>
          }
        >
          <PlatformStatus />
        </Suspense>
      </section>

      <section className="border-t border-slate-300 bg-white">
        <div className="mx-auto w-full max-w-7xl px-6 py-20 lg:px-10">
          <div className="mb-8 flex items-end justify-between gap-6">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-teal-700">
                First migrated domain
              </p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight">
                Alumni directory
              </h2>
            </div>
            <Link
              className="rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-teal-800"
              href="/alumni"
            >
              Open directory
            </Link>
          </div>
          <div className="grid gap-px overflow-hidden rounded-3xl border border-slate-200 bg-slate-200 md:grid-cols-3">
            {domains.map((domain) => (
              <article className="bg-white p-8" key={domain.number}>
                <span className="text-sm font-mono text-teal-700">
                  {domain.number}
                </span>
                <h2 className="mt-10 text-2xl font-semibold tracking-tight">
                  {domain.title}
                </h2>
                <p className="mt-3 leading-7 text-slate-500">
                  {domain.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
