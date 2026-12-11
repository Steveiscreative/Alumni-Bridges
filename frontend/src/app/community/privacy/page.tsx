"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";

import {
  CommunityPrivacy,
  getCommunityPrivacy,
  updateCommunityPrivacy,
} from "@/lib/api";

export default function CommunityPrivacyPage() {
  const router = useRouter();
  const [privacy, setPrivacy] = useState<CommunityPrivacy | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getCommunityPrivacy()
      .then(setPrivacy)
      .catch((cause) => {
        if (cause instanceof Error && cause.message.includes("Unauthenticated")) {
          router.replace("/login");
          return;
        }
        setError(cause instanceof Error ? cause.message : "Privacy settings unavailable.");
      });
  }, [router]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!privacy) return;
    setSaving(true);
    setSaved(false);
    setError(null);

    try {
      setPrivacy(await updateCommunityPrivacy(privacy));
      setSaved(true);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not save privacy settings.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f4f1e9] text-[#15342f]">
      <header className="mx-auto flex w-full max-w-4xl items-center justify-between px-5 py-6 sm:px-8">
        <Link className="font-semibold" href="/account">
          Alumni Bridges
        </Link>
        <Link className="text-sm font-semibold text-[#42625b]" href="/account">
          Back to account
        </Link>
      </header>

      <div className="mx-auto w-full max-w-4xl px-5 py-10 sm:px-8">
        <h1 className="display text-4xl font-semibold tracking-[-0.035em] sm:text-5xl">
          Profile & privacy
        </h1>
        <p className="mt-4 max-w-2xl leading-7 text-[#647a74]">
          Choose how your profile appears to other alumni. You can change these
          settings at any time.
        </p>

        {!privacy && !error && (
          <p className="mt-10 text-[#71827d]">Loading your settings...</p>
        )}
        {error && (
          <p className="mt-8 rounded-xl bg-rose-50 p-4 text-sm text-rose-800" role="alert">
            {error}
          </p>
        )}

        {privacy && (
          <form className="mt-10 grid gap-8" onSubmit={handleSubmit}>
            <section className="rounded-3xl border border-[#c9d5cf] bg-white p-6 sm:p-8">
              <h2 className="text-xl font-semibold">Profile introduction</h2>
              <div className="mt-6 grid gap-5">
                <label className="grid gap-2 text-sm font-semibold">
                  Headline
                  <input
                    className="rounded-xl border border-[#b8c8c1] px-4 py-3 font-normal outline-none focus:border-[#2b7667] focus:ring-2 focus:ring-[#d5e5dc]"
                    maxLength={160}
                    onChange={(event) =>
                      setPrivacy({ ...privacy, headline: event.target.value })
                    }
                    placeholder="What would you like alumni to know?"
                    value={privacy.headline ?? ""}
                  />
                </label>
                <label className="grid gap-2 text-sm font-semibold">
                  Bio
                  <textarea
                    className="min-h-36 resize-y rounded-xl border border-[#b8c8c1] px-4 py-3 font-normal leading-7 outline-none focus:border-[#2b7667] focus:ring-2 focus:ring-[#d5e5dc]"
                    maxLength={1200}
                    onChange={(event) =>
                      setPrivacy({ ...privacy, bio: event.target.value })
                    }
                    placeholder="Share your work, interests, or how you would like to reconnect."
                    value={privacy.bio ?? ""}
                  />
                </label>
              </div>
            </section>

            <section className="rounded-3xl border border-[#c9d5cf] bg-white p-6 sm:p-8">
              <h2 className="text-xl font-semibold">Visibility</h2>
              <div className="mt-5 divide-y divide-[#e3e9e5]">
                <PrivacyToggle
                  checked={privacy.discoverable}
                  description="Show your profile in alumni search and the directory."
                  label="Appear in the directory"
                  onChange={(discoverable) => setPrivacy({ ...privacy, discoverable })}
                />
                <PrivacyToggle
                  checked={privacy.show_location}
                  description="Show your city and state on your community profile."
                  label="Show location"
                  onChange={(show_location) => setPrivacy({ ...privacy, show_location })}
                />
                <PrivacyToggle
                  checked={privacy.show_email}
                  description="Allow signed-in alumni to see your email address."
                  label="Show email"
                  onChange={(show_email) => setPrivacy({ ...privacy, show_email })}
                />
                <PrivacyToggle
                  checked={privacy.show_social_links}
                  description="Show your social profile links on your community profile."
                  label="Show social links"
                  onChange={(show_social_links) =>
                    setPrivacy({ ...privacy, show_social_links })
                  }
                />
                <PrivacyToggle
                  checked={privacy.allow_connection_requests}
                  description="Let other alumni send you connection requests."
                  label="Allow connection requests"
                  onChange={(allow_connection_requests) =>
                    setPrivacy({ ...privacy, allow_connection_requests })
                  }
                />
              </div>
            </section>

            {saved && (
              <p className="rounded-xl bg-[#e8f1e5] p-4 text-sm text-[#245147]" role="status">
                Privacy settings saved.
              </p>
            )}
            <button
              className="justify-self-end rounded-full bg-[#174d42] px-6 py-3 text-sm font-semibold text-white disabled:opacity-60"
              disabled={saving}
              type="submit"
            >
              {saving ? "Saving..." : "Save preferences"}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}

function PrivacyToggle({
  checked,
  description,
  label,
  onChange,
}: {
  checked: boolean;
  description: string;
  label: string;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-6 py-5">
      <span>
        <span className="font-semibold">{label}</span>
        <span className="mt-1 block max-w-xl text-sm leading-6 text-[#71827d]">
          {description}
        </span>
      </span>
      <input
        checked={checked}
        className="mt-1 size-5 accent-[#174d42]"
        onChange={(event) => onChange(event.target.checked)}
        type="checkbox"
      />
    </label>
  );
}
