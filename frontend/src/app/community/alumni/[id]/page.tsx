"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

import {
  CommunityProfile as CommunityProfileData,
  getCommunityProfile,
  removeConnection,
  requestConnection,
} from "@/lib/api";

export default function CommunityProfilePage() {
  return (
    <Suspense
      fallback={
        <main className="grid min-h-screen place-items-center bg-[#f4f1e9] text-[#71827d]">
          Loading community profile...
        </main>
      }
    >
      <CommunityProfile />
    </Suspense>
  );
}

function CommunityProfile() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [profile, setProfile] = useState<CommunityProfileData | null>(null);
  const [connectionId, setConnectionId] = useState<number | null>(null);
  const [connectionMessage, setConnectionMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getCommunityProfile(Number(params.id))
      .then((result) => {
        setProfile(result.data);
        setConnectionId(result.connection_id);
      })
      .catch((cause) => {
        if (cause instanceof Error && cause.message.includes("Unauthenticated")) {
          router.replace("/login");
          return;
        }
        setError(cause instanceof Error ? cause.message : "Profile unavailable.");
      })
      .finally(() => setLoading(false));
  }, [params.id, router]);

  async function handleConnection() {
    if (!profile) return;
    setSaving(true);
    setError(null);
    try {
      if (connectionId && profile.connection_status === "pending_sent") {
        await removeConnection(connectionId);
        setProfile({ ...profile, connection_status: "none" });
        setConnectionId(null);
      } else {
        await requestConnection(profile.student_id, connectionMessage);
        setProfile({ ...profile, connection_status: "pending_sent" });
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Connection request failed.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f4f1e9] text-[#15342f]">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-6 sm:px-8">
        <Link className="flex items-center gap-3 font-semibold" href="/">
          <span className="grid size-9 place-items-center rounded-full bg-[#174d42] text-xs text-white">
            AB
          </span>
          Alumni Bridges
        </Link>
        <Link className="text-sm font-semibold text-[#42625b]" href="/alumni">
          Back to directory
        </Link>
      </header>

      <div className="mx-auto w-full max-w-5xl px-5 py-12 sm:px-8">
        {loading && (
          <div className="rounded-3xl bg-white p-10 text-[#71827d]">
            Loading community profile...
          </div>
        )}
        {error && (
          <div className="rounded-3xl border border-rose-200 bg-rose-50 p-6 text-rose-800" role="alert">
            {error}
          </div>
        )}
        {profile && (
          <article className="overflow-hidden rounded-[2rem] border border-[#c9d5cf] bg-white shadow-[0_24px_70px_rgba(30,62,55,0.08)]">
            <div className="bg-[#173f37] px-7 py-10 text-white sm:px-10 sm:py-14">
              <div className="flex flex-col justify-between gap-8 sm:flex-row sm:items-end">
                <div>
                  <div className="grid size-16 place-items-center rounded-full bg-[#dce8d8] text-xl font-semibold text-[#174d42]">
                    {profile.first_name[0]}
                    {profile.last_name[0]}
                  </div>
                  <h1 className="display mt-7 text-5xl font-semibold tracking-[-0.035em]">
                    {profile.first_name} {profile.last_name}
                  </h1>
                  {profile.headline && (
                    <p className="mt-3 max-w-xl text-lg text-[#c6dad2]">
                      {profile.headline}
                    </p>
                  )}
                </div>
                {!profile.is_self &&
                  profile.connection_status === "none" &&
                  profile.allow_connection_requests && (
                  <div className="w-full max-w-sm">
                    <label className="block text-xs font-semibold uppercase tracking-[0.14em] text-[#a9cbc0]">
                      Add a note
                      <textarea
                        className="mt-2 min-h-24 w-full resize-y rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm font-normal normal-case leading-6 tracking-normal text-white outline-none placeholder:text-white/45 focus:border-white/50"
                        maxLength={500}
                        onChange={(event) => setConnectionMessage(event.target.value)}
                        placeholder="Optional: explain why you would like to connect."
                        value={connectionMessage}
                      />
                    </label>
                    <button
                      className="mt-3 rounded-full bg-white px-5 py-3 text-sm font-semibold text-[#174d42] disabled:opacity-60"
                      disabled={saving}
                      onClick={handleConnection}
                    >
                      {saving ? "Sending..." : "Request connection"}
                    </button>
                  </div>
                  )}
                {!profile.is_self && profile.connection_status === "pending_sent" && (
                  <button
                    className="rounded-full border border-white/35 px-5 py-3 text-sm font-semibold text-white disabled:opacity-60"
                    disabled={saving}
                    onClick={handleConnection}
                  >
                    Cancel request
                  </button>
                )}
                {!profile.is_self && profile.connection_status === "pending_received" && (
                  <Link
                    className="rounded-full bg-white px-5 py-3 text-sm font-semibold text-[#174d42]"
                    href="/connections"
                  >
                    Respond to request
                  </Link>
                )}
                {!profile.is_self && profile.connection_status === "connected" && (
                  <span className="rounded-full bg-[#dce8d8] px-4 py-2 text-sm font-semibold text-[#174d42]">
                    Connected
                  </span>
                )}
              </div>
            </div>

            <div className="grid gap-10 p-7 sm:p-10 lg:grid-cols-[1.2fr_0.8fr]">
              <div>
                <h2 className="text-xl font-semibold">About</h2>
                <p className="mt-4 whitespace-pre-line leading-8 text-[#58716a]">
                  {profile.bio || "This alumnus has not added a profile introduction yet."}
                </p>
                <div className="mt-8 border-t border-[#dce4df] pt-6">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#71827d]">
                    Education
                  </p>
                  <p className="mt-3 font-semibold">{profile.degree ?? "Degree not shared"}</p>
                  <p className="mt-1 text-sm text-[#71827d]">
                    {profile.department ?? "Department not shared"}
                    {profile.graduation_year ? ` · Class of ${profile.graduation_year}` : ""}
                  </p>
                </div>
              </div>

              <aside className="rounded-2xl bg-[#f1f4ee] p-6">
                <h2 className="font-semibold">Visible details</h2>
                <dl className="mt-5 grid gap-5 text-sm">
                  {profile.city && profile.state && (
                    <div>
                      <dt className="text-[#71827d]">Location</dt>
                      <dd className="mt-1 font-medium">
                        {profile.city}, {profile.state}
                      </dd>
                    </div>
                  )}
                  {profile.email && (
                    <div>
                      <dt className="text-[#71827d]">Email</dt>
                      <dd className="mt-1 break-all font-medium">{profile.email}</dd>
                    </div>
                  )}
                  {profile.social_media?.linkedin && (
                    <div>
                      <dt className="text-[#71827d]">LinkedIn</dt>
                      <dd className="mt-1 break-all font-medium">
                        {profile.social_media.linkedin}
                      </dd>
                    </div>
                  )}
                </dl>
                {!profile.city && !profile.email && !profile.social_media?.linkedin && (
                  <p className="text-sm leading-6 text-[#71827d]">
                    This alumnus keeps contact details private.
                  </p>
                )}
              </aside>
            </div>
          </article>
        )}
      </div>
    </main>
  );
}
