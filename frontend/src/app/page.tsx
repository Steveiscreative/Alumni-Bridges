import Link from "next/link";
import { Suspense } from "react";

import { getApiHealth } from "@/lib/api";

const capabilities = [
  {
    title: "A directory people actually want to use",
    description:
      "Help alumni find classmates by name, class year, degree, or department without turning personal information into a public feed.",
  },
  {
    title: "One record behind every relationship",
    description:
      "Keep contact details, education, connection preferences, giving history, and institutional updates connected to the same source of truth.",
  },
  {
    title: "Giving with institutional context",
    description:
      "Connect donations to alumni and turn the resulting data into useful reporting for advancement teams.",
  },
];

async function PlatformStatus() {
  const health = await getApiHealth();

  return (
    <span className="inline-flex items-center gap-2 text-xs font-semibold text-white/75">
      <span
        className={`size-2 rounded-full ${
          health.status === "ok" ? "bg-lime-300" : "bg-amber-300"
        }`}
      />
      {health.status === "ok" ? "Platform online" : "Platform in development"}
    </span>
  );
}

function ArrowIcon() {
  return (
    <svg
      aria-hidden="true"
      className="size-4"
      fill="none"
      viewBox="0 0 16 16"
    >
      <path
        d="M2.5 8h10m-4-4 4 4-4 4"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
      />
    </svg>
  );
}

export default function Home() {
  return (
    <main className="overflow-hidden bg-[#f4f1e9] text-[#15342f]">
      <header className="mx-auto flex w-full max-w-7xl items-center justify-between px-5 py-5 sm:px-8 lg:px-10">
        <Link
          className="group flex items-center gap-3 font-semibold tracking-[-0.02em]"
          href="/"
        >
          <span className="grid size-9 place-items-center rounded-full bg-[#174d42] text-xs text-white transition-transform group-hover:-rotate-6">
            AB
          </span>
          <span className="text-lg">Alumni Bridges</span>
        </Link>
        <nav
          aria-label="Primary navigation"
          className="flex items-center gap-2 sm:gap-5"
        >
          <Link
            className="hidden text-sm font-semibold text-[#42625b] transition hover:text-[#15342f] sm:inline"
            href="/alumni"
          >
            Directory
          </Link>
          <Link
            className="hidden text-sm font-semibold text-[#42625b] transition hover:text-[#15342f] md:inline"
            href="/admin/login"
          >
            Staff
          </Link>
          <Link
            className="rounded-full border border-[#b9c8c1] px-4 py-2.5 text-sm font-semibold transition hover:border-[#174d42] hover:bg-white/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#174d42]"
            href="/login"
          >
            Sign in
          </Link>
        </nav>
      </header>

      <section className="mx-auto grid w-full max-w-7xl gap-14 px-5 pb-20 pt-16 sm:px-8 sm:pt-24 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:px-10 lg:pb-28 lg:pt-28">
        <div>
          <h1 className="display max-w-3xl text-balance text-[clamp(3.4rem,7.5vw,6rem)] font-semibold leading-[0.93] tracking-[-0.04em]">
            Alumni relationships should keep growing.
          </h1>
          <p className="mt-8 max-w-xl text-lg leading-8 text-[#4f6b65] sm:text-xl">
            Alumni Bridges gives institutions one trusted place to reconnect
            people, protect their records, support community, and understand
            giving.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link
              className="inline-flex items-center justify-center gap-3 rounded-full bg-[#174d42] px-6 py-3.5 text-sm font-semibold text-white shadow-[0_10px_28px_rgba(23,77,66,0.18)] transition hover:bg-[#103c34] hover:shadow-[0_14px_34px_rgba(23,77,66,0.24)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#174d42]"
              href="/alumni"
            >
              Explore the directory
              <ArrowIcon />
            </Link>
            <Link
              className="inline-flex items-center justify-center rounded-full px-6 py-3.5 text-sm font-semibold text-[#174d42] underline decoration-[#9bb5ab] underline-offset-4 transition hover:decoration-[#174d42]"
              href="/login"
            >
              Sign in to your account
            </Link>
          </div>
          <p className="mt-7 text-sm text-[#657c76]">
            Built for alumni communities. Designed for advancement teams.
          </p>
        </div>

        <div className="relative mx-auto w-full max-w-xl lg:ml-auto">
          <div className="absolute -left-8 top-20 -z-0 h-44 w-44 rounded-full bg-[#d9e5c5]" />
          <div className="relative overflow-hidden rounded-[2rem] border border-[#bed0c8] bg-[#fffdf8] p-4 shadow-[0_28px_80px_rgba(30,62,55,0.14)] sm:p-6">
            <div className="rounded-[1.35rem] bg-[#163f37] p-5 text-white sm:p-7">
              <div className="flex items-center justify-between border-b border-white/15 pb-5">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#a9cbc0]">
                    Community preview
                  </p>
                  <p className="mt-1 text-lg font-semibold">Find your people</p>
                </div>
                <div className="flex -space-x-2" aria-hidden="true">
                  <span className="grid size-9 place-items-center rounded-full border-2 border-[#163f37] bg-[#e7b87a] text-xs font-bold text-[#5a3817]">
                    MC
                  </span>
                  <span className="grid size-9 place-items-center rounded-full border-2 border-[#163f37] bg-[#a8c7bb] text-xs font-bold text-[#214b40]">
                    JB
                  </span>
                  <span className="grid size-9 place-items-center rounded-full border-2 border-[#163f37] bg-[#d9c3dd] text-xs font-bold text-[#54385a]">
                    PP
                  </span>
                </div>
              </div>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl bg-white/9 p-4">
                  <p className="text-xs text-[#a9cbc0]">Search by</p>
                  <p className="mt-2 text-sm font-semibold">
                    Name, class, degree, department
                  </p>
                </div>
                <div className="rounded-2xl bg-[#d8eddd] p-4 text-[#153d34]">
                  <p className="text-xs text-[#4d6c64]">Privacy</p>
                  <p className="mt-2 text-sm font-semibold">
                    You decide what to share
                  </p>
                </div>
              </div>
            </div>
            <div className="grid gap-4 px-2 pb-2 pt-6 sm:grid-cols-[1fr_auto] sm:items-end">
              <div>
                <p className="text-sm font-semibold">Built around permission</p>
                <p className="mt-2 max-w-sm text-sm leading-6 text-[#61756f]">
                  Reconnect through intentional requests—not public exposure
                  or an always-on social feed.
                </p>
              </div>
              <Link
                className="inline-flex size-11 items-center justify-center rounded-full border border-[#b9c8c1] text-[#174d42] transition hover:border-[#174d42] hover:bg-[#edf3eb]"
                href="/alumni"
                aria-label="Explore the alumni directory"
              >
                <ArrowIcon />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-[#cad5cd] bg-[#fbfaf6]">
        <div className="mx-auto grid w-full max-w-7xl divide-y divide-[#dbe3dd] px-5 sm:px-8 md:grid-cols-3 md:divide-x md:divide-y-0 lg:px-10">
          <div className="py-7 md:pr-8">
            <p className="font-semibold">Alumni</p>
            <p className="mt-2 text-sm leading-6 text-[#5f746e]">
              Find classmates and control your presence.
            </p>
          </div>
          <div className="py-7 md:px-8">
            <p className="font-semibold">Advancement teams</p>
            <p className="mt-2 text-sm leading-6 text-[#5f746e]">
              Work from connected records and useful reports.
            </p>
          </div>
          <div className="py-7 md:pl-8">
            <p className="font-semibold">Institutions</p>
            <p className="mt-2 text-sm leading-6 text-[#5f746e]">
              Strengthen relationships without losing governance.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-5 py-24 sm:px-8 lg:px-10 lg:py-32">
        <div className="grid gap-12 lg:grid-cols-[0.72fr_1.28fr] lg:gap-20">
          <div>
            <h2 className="display max-w-md text-4xl font-semibold leading-[1.03] tracking-[-0.035em] sm:text-5xl">
              One platform. Two clear experiences.
            </h2>
            <p className="mt-6 max-w-md text-base leading-7 text-[#58716a]">
              Alumni need warmth, control, and useful connections. Staff need
              reliable operations. Alumni Bridges respects both jobs.
            </p>
          </div>
          <div className="grid gap-10 sm:grid-cols-2">
            <div className="border-t-2 border-[#174d42] pt-6">
              <h3 className="text-xl font-semibold">For alumni</h3>
              <ul className="mt-5 grid gap-4 text-sm leading-6 text-[#58716a]">
                <li>Find people by shared education and experience</li>
                <li>Maintain your own profile from one account</li>
                <li>Choose what others can see</li>
                <li>Request meaningful connections</li>
              </ul>
            </div>
            <div className="border-t-2 border-[#d4a55e] pt-6">
              <h3 className="text-xl font-semibold">For institution staff</h3>
              <ul className="mt-5 grid gap-4 text-sm leading-6 text-[#58716a]">
                <li>Manage authoritative alumni records</li>
                <li>Track gifts and payment types</li>
                <li>Maintain controlled institutional data</li>
                <li>Moderate community access and requests</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#dce5d6]">
        <div className="mx-auto w-full max-w-7xl px-5 py-24 sm:px-8 lg:px-10 lg:py-32">
          <div className="max-w-2xl">
            <h2 className="display text-4xl font-semibold leading-[1.03] tracking-[-0.035em] sm:text-5xl">
              Relationship data, without losing the relationship.
            </h2>
            <p className="mt-6 text-lg leading-8 text-[#4e6a62]">
              Community, records, and giving belong in one connected workflow.
              Each capability serves the people behind the data.
            </p>
          </div>
          <div className="mt-14 divide-y divide-[#adc0b2] border-t border-[#adc0b2]">
            {capabilities.map((capability) => (
              <div
                className="grid gap-4 py-8 sm:grid-cols-[0.8fr_1.2fr] sm:gap-12"
                key={capability.title}
              >
                <h3 className="text-xl font-semibold">{capability.title}</h3>
                <p className="max-w-2xl text-base leading-7 text-[#4e6a62]">
                  {capability.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#173f37] text-white">
        <div className="mx-auto grid w-full max-w-7xl gap-10 px-5 py-20 sm:px-8 lg:grid-cols-[1fr_auto] lg:items-center lg:px-10 lg:py-24">
          <div>
            <h2 className="display max-w-3xl text-4xl font-semibold leading-[1.02] tracking-[-0.035em] sm:text-5xl">
              Start with the people you already know.
            </h2>
            <p className="mt-5 max-w-xl text-base leading-7 text-[#b9d0c8]">
              Explore the migrated alumni directory, or return to your
              institution&apos;s private account area.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
            <Link
              className="inline-flex items-center justify-center gap-3 rounded-full bg-white px-6 py-3.5 text-sm font-semibold text-[#174d42] transition hover:bg-[#e8f0e9]"
              href="/alumni"
            >
              Open the directory
              <ArrowIcon />
            </Link>
            <Link
              className="inline-flex items-center justify-center rounded-full border border-white/30 px-6 py-3.5 text-sm font-semibold text-white transition hover:border-white/60 hover:bg-white/5"
              href="/login"
            >
              Alumni sign in
            </Link>
          </div>
        </div>
      </section>

      <footer className="bg-[#102f29] text-white">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-5 py-8 text-sm sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-10">
          <div>
            <p className="font-semibold">Alumni Bridges</p>
            <p className="mt-1 text-white/55">
              Built to preserve the people behind the data.
            </p>
          </div>
          <Suspense
            fallback={
              <span className="text-xs font-semibold text-white/55">
                Checking platform...
              </span>
            }
          >
            <PlatformStatus />
          </Suspense>
        </div>
      </footer>
    </main>
  );
}
