"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import {
  ConnectionList,
  acceptConnection,
  getConnections,
  removeConnection,
} from "@/lib/api";

export default function ConnectionsPage() {
  const router = useRouter();
  const [connections, setConnections] = useState<ConnectionList | null>(null);
  const [working, setWorking] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    try {
      setConnections(await getConnections());
    } catch (cause) {
      if (cause instanceof Error && cause.message.includes("Unauthenticated")) {
        router.replace("/login");
        return;
      }
      setError(cause instanceof Error ? cause.message : "Connections unavailable.");
    }
  }

  useEffect(() => {
    getConnections()
      .then(setConnections)
      .catch((cause) => {
        if (cause instanceof Error && cause.message.includes("Unauthenticated")) {
          router.replace("/login");
          return;
        }
        setError(cause instanceof Error ? cause.message : "Connections unavailable.");
      });
  }, [router]);

  async function handleAction(id: number, action: "accept" | "remove") {
    setWorking(id);
    setError(null);
    try {
      if (action === "accept") await acceptConnection(id);
      else await removeConnection(id);
      await load();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Connection update failed.");
    } finally {
      setWorking(null);
    }
  }

  return (
    <main className="min-h-screen bg-[#f4f1e9] text-[#15342f]">
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-5 py-6 sm:px-8">
        <Link className="font-semibold" href="/account">
          Alumni Bridges
        </Link>
        <Link className="text-sm font-semibold text-[#42625b]" href="/alumni">
          Find alumni
        </Link>
      </header>

      <div className="mx-auto w-full max-w-5xl px-5 py-12 sm:px-8">
        <h1 className="display text-4xl font-semibold tracking-[-0.035em] sm:text-5xl">
          Your connections
        </h1>
        <p className="mt-4 max-w-2xl leading-7 text-[#647a74]">
          Connection requests are private and require consent. You can cancel,
          decline, or remove a connection at any time.
        </p>

        {error && (
          <p className="mt-8 rounded-xl bg-rose-50 p-4 text-sm text-rose-800" role="alert">
            {error}
          </p>
        )}
        {!connections && !error && (
          <p className="mt-10 text-[#71827d]">Loading connections...</p>
        )}

        {connections && (
          <div className="mt-10 grid gap-8">
            <ConnectionSection
              action="respond"
              connections={connections.incoming}
              description="People who asked to connect with you."
              empty="No new requests."
              onAction={handleAction}
              title="Incoming requests"
              working={working}
            />
            <ConnectionSection
              action="cancel"
              connections={connections.outgoing}
              description="Requests waiting for the other alumnus."
              empty="No pending requests."
              onAction={handleAction}
              title="Sent requests"
              working={working}
            />
            <ConnectionSection
              action="remove"
              connections={connections.connections}
              description="Alumni who accepted your connection."
              empty="No connections yet. Start with the alumni directory."
              onAction={handleAction}
              title="Connections"
              working={working}
            />
          </div>
        )}
      </div>
    </main>
  );
}

function ConnectionSection({
  action,
  connections,
  description,
  empty,
  onAction,
  title,
  working,
}: {
  action: "respond" | "cancel" | "remove";
  connections: ConnectionList["connections"];
  description: string;
  empty: string;
  onAction: (id: number, action: "accept" | "remove") => Promise<void>;
  title: string;
  working: number | null;
}) {
  return (
    <section className="rounded-3xl border border-[#c9d5cf] bg-white p-6 sm:p-8">
      <h2 className="text-xl font-semibold">{title}</h2>
      <p className="mt-2 text-sm text-[#71827d]">{description}</p>
      <div className="mt-5 divide-y divide-[#e3e9e5]">
        {connections.length === 0 && (
          <p className="py-6 text-sm text-[#71827d]">{empty}</p>
        )}
        {connections.map((connection) => (
          <div
            className="flex flex-col justify-between gap-4 py-5 sm:flex-row sm:items-center"
            key={connection.id}
          >
            <Link href={`/community/alumni/${connection.person.id}`}>
              <p className="font-semibold">
                {connection.person.first_name} {connection.person.last_name}
              </p>
              <p className="mt-1 text-sm text-[#71827d]">
                {connection.person.department ?? "Department not shared"}
                {connection.person.graduation_year
                  ? ` · Class of ${connection.person.graduation_year}`
                  : ""}
              </p>
              {connection.direction === "incoming" && connection.message && (
                <p className="mt-3 max-w-2xl rounded-xl bg-[#f1f4ee] p-3 text-sm leading-6 text-[#506960]">
                  “{connection.message}”
                </p>
              )}
            </Link>
            <div className="flex gap-2">
              {action === "respond" && (
                <button
                  className="rounded-full bg-[#174d42] px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
                  disabled={working === connection.id}
                  onClick={() => onAction(connection.id, "accept")}
                >
                  Accept
                </button>
              )}
              <button
                className="rounded-full border border-[#b8c8c1] px-4 py-2 text-sm font-semibold disabled:opacity-50"
                disabled={working === connection.id}
                onClick={() => onAction(connection.id, "remove")}
              >
                {action === "respond"
                  ? "Decline"
                  : action === "cancel"
                    ? "Cancel"
                    : "Remove"}
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
