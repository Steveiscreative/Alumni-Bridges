"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { adminSignOut, signOut } from "@/lib/api";
import { useAuthStore } from "@/stores/auth-store";

export function SiteHeader() {
  const router = useRouter();
  const alumni = useAuthStore((state) => state.alumni);
  const admin = useAuthStore((state) => state.admin);
  const hydrated = useAuthStore((state) => state.hydrated);
  const clearAlumni = useAuthStore((state) => state.clearAlumni);
  const clearAdmin = useAuthStore((state) => state.clearAdmin);

  async function handleSignOut() {
    if (admin) {
      await adminSignOut();
      clearAdmin();
    } else {
      await signOut();
      clearAlumni();
    }
    router.replace("/");
    router.refresh();
  }

  const staffLinks = admin
    ? [
        { href: "/admin", label: "Overview" },
        { href: "/admin/alumni", label: "Alumni" },
        { href: "/admin/donations", label: "Giving" },
        { href: "/admin/reports", label: "Reports" },
        { href: "/admin/reference-data", label: "Reference data" },
        ...(admin.role_id >= 3
          ? [{ href: "/admin/staff", label: "Staff accounts" }]
          : []),
      ]
    : [];

  return (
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

      <nav aria-label="Primary navigation">
        {!hydrated ? (
          <span className="rounded-full border border-[#b9c8c1] px-4 py-2.5 text-sm font-semibold text-[#71827d]">
            Loading...
          </span>
        ) : admin ? (
          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-5 text-sm font-semibold text-[#42625b] lg:flex">
              <Link className="hover:text-[#15342f]" href="/admin">
                Staff workspace
              </Link>
              <Link className="hover:text-[#15342f]" href="/admin/alumni">
                Alumni
              </Link>
              <Link className="hover:text-[#15342f]" href="/admin/reports">
                Reports
              </Link>
            </div>
            <UserMenu
              initials={`${admin.first_name[0]}${admin.last_name[0]}`}
              links={staffLinks}
              name={`${admin.first_name} ${admin.last_name}`}
              onSignOut={handleSignOut}
              role={admin.role_id >= 3 ? "Administrator" : "Staff"}
            />
          </div>
        ) : alumni ? (
          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-5 text-sm font-semibold text-[#42625b] md:flex">
              <Link className="hover:text-[#15342f]" href="/alumni">
                Directory
              </Link>
              <Link className="hover:text-[#15342f]" href="/connections">
                Connections
              </Link>
            </div>
            <UserMenu
              initials={`${alumni.first_name[0]}${alumni.last_name[0]}`}
              links={[
                { href: "/account", label: "My account" },
                { href: "/account/edit", label: "Edit account" },
                { href: "/community/privacy", label: "Profile & privacy" },
                { href: "/connections", label: "Connections" },
              ]}
              name={`${alumni.first_name} ${alumni.last_name}`}
              onSignOut={handleSignOut}
              role="Alumni"
            />
          </div>
        ) : (
          <div className="flex items-center gap-2 sm:gap-5">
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
          </div>
        )}
      </nav>
    </header>
  );
}

function UserMenu({
  initials,
  links,
  name,
  onSignOut,
  role,
}: {
  initials: string;
  links: Array<{ href: string; label: string }>;
  name: string;
  onSignOut: () => Promise<void>;
  role: string;
}) {
  return (
    <details className="group relative">
      <summary className="flex cursor-pointer list-none items-center gap-3 rounded-full border border-[#b9c8c1] bg-white/70 p-1.5 pr-4 text-sm font-semibold text-[#274a43] transition hover:border-[#174d42] [&::-webkit-details-marker]:hidden">
        <span className="grid size-8 place-items-center rounded-full bg-[#dce8d8] text-xs text-[#174d42]">
          {initials}
        </span>
        <span className="hidden sm:inline">{name.split(" ")[0]}</span>
        <svg aria-hidden="true" className="size-3.5" fill="none" viewBox="0 0 14 14">
          <path
            d="m3.5 5 3.5 3.5L10.5 5"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.5"
          />
        </svg>
      </summary>
      <div className="absolute right-0 z-50 mt-3 w-64 overflow-hidden rounded-2xl border border-[#c9d5cf] bg-white p-2 shadow-[0_18px_50px_rgba(30,62,55,0.18)]">
        <div className="border-b border-[#e3e9e5] px-3 py-3">
          <p className="truncate font-semibold">{name}</p>
          <p className="mt-1 text-xs text-[#71827d]">{role}</p>
        </div>
        <div className="grid py-2">
          {links.map((link) => (
            <Link
              className="rounded-xl px-3 py-2.5 text-sm font-medium text-[#42625b] hover:bg-[#f1f4ee] hover:text-[#174d42]"
              href={link.href}
              key={link.href}
            >
              {link.label}
            </Link>
          ))}
        </div>
        <button
          className="w-full rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-[#924a43] hover:bg-rose-50"
          onClick={onSignOut}
        >
          Sign out
        </button>
      </div>
    </details>
  );
}
