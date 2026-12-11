"use client";

import { FormEvent, useEffect, useState } from "react";

import { AdminShell } from "@/components/AdminShell";
import {
  ReferenceDataItem,
  ReferenceDataType,
  createReferenceData,
  deleteReferenceData,
  getReferenceData,
  renameReferenceData,
} from "@/lib/api";

const labels: Record<ReferenceDataType, string> = {
  degrees: "Degrees",
  departments: "Departments",
};

export default function ReferenceDataPage() {
  return (
    <AdminShell>
      <ReferenceData />
    </AdminShell>
  );
}

function ReferenceData() {
  const [type, setType] = useState<ReferenceDataType>("degrees");
  const [items, setItems] = useState<ReferenceDataItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [newName, setNewName] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editName, setEditName] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getReferenceData(type)
      .then(setItems)
      .catch((cause) =>
        setError(cause instanceof Error ? cause.message : "Reference data unavailable."),
      )
      .finally(() => setLoading(false));
  }, [type]);

  async function handleCreate(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const created = await createReferenceData(type, newName);
      setItems((current) =>
        [...current, created].sort((left, right) =>
          left.name.localeCompare(right.name),
        ),
      );
      setNewName("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not add value.");
    } finally {
      setSaving(false);
    }
  }

  async function handleRename(id: number) {
    setSaving(true);
    setError(null);
    try {
      const updated = await renameReferenceData(type, id, editName);
      setItems((current) =>
        current
          .map((item) => (item.id === id ? updated : item))
          .sort((left, right) => left.name.localeCompare(right.name)),
      );
      setEditingId(null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not rename value.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(item: ReferenceDataItem) {
    if (
      !window.confirm(
        `Delete "${item.name}"? This cannot be undone and is only allowed when no alumni use it.`,
      )
    ) {
      return;
    }

    setSaving(true);
    setError(null);
    try {
      await deleteReferenceData(type, item.id);
      setItems((current) => current.filter((value) => value.id !== item.id));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not delete value.");
    } finally {
      setSaving(false);
    }
  }

  function changeType(nextType: ReferenceDataType) {
    setType(nextType);
    setItems([]);
    setLoading(true);
    setError(null);
    setEditingId(null);
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-5 py-12 sm:px-8 lg:px-10">
      <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#467066]">
        Controlled values
      </p>
      <h1 className="display mt-3 text-4xl font-semibold tracking-[-0.035em]">
        Reference data
      </h1>
      <p className="mt-3 max-w-2xl leading-7 text-[#647a74]">
        Keep the degree and department choices staff can assign to alumni
        records. Renaming a value updates linked records in the same operation.
      </p>

      <div className="mt-8 flex gap-2 rounded-full bg-[#e4eae3] p-1.5 sm:w-fit">
        {(["degrees", "departments"] as ReferenceDataType[]).map((value) => (
          <button
            className={`rounded-full px-5 py-2.5 text-sm font-semibold transition ${
              type === value
                ? "bg-white text-[#174d42] shadow-sm"
                : "text-[#647a74] hover:text-[#174d42]"
            }`}
            key={value}
            onClick={() => changeType(value)}
          >
            {labels[value]}
          </button>
        ))}
      </div>

      <div className="mt-7 rounded-3xl border border-[#c9d5cf] bg-white">
        <form
          className="flex flex-col gap-3 border-b border-[#dce4df] p-5 sm:flex-row"
          onSubmit={handleCreate}
        >
          <label className="sr-only" htmlFor="new-reference-value">
            New {type === "degrees" ? "degree" : "department"}
          </label>
          <input
            className="min-w-0 flex-1 rounded-xl border border-[#b8c8c1] px-4 py-3 outline-none focus:border-[#2b7667] focus:ring-2 focus:ring-[#d5e5dc]"
            id="new-reference-value"
            onChange={(event) => setNewName(event.target.value)}
            placeholder={`Add a ${type === "degrees" ? "degree" : "department"}`}
            required
            value={newName}
          />
          <button
            className="rounded-xl bg-[#174d42] px-5 py-3 text-sm font-semibold text-white disabled:opacity-60"
            disabled={saving}
          >
            Add value
          </button>
        </form>

        {error && (
          <p className="m-5 rounded-xl bg-rose-50 p-4 text-sm text-rose-800" role="alert">
            {error}
          </p>
        )}
        {loading && <p className="p-8 text-[#71827d]">Loading values...</p>}
        {!loading && items.length === 0 && (
          <p className="p-10 text-center text-[#71827d]">No values configured.</p>
        )}
        <div className="divide-y divide-[#e3e9e5]">
          {items.map((item) => (
            <div className="grid gap-4 px-6 py-5 sm:grid-cols-[1fr_auto] sm:items-center" key={item.id}>
              {editingId === item.id ? (
                <div className="flex flex-col gap-3 sm:flex-row">
                  <input
                    autoFocus
                    className="min-w-0 flex-1 rounded-xl border border-[#b8c8c1] px-4 py-2.5 outline-none focus:border-[#2b7667] focus:ring-2 focus:ring-[#d5e5dc]"
                    onChange={(event) => setEditName(event.target.value)}
                    value={editName}
                  />
                  <button
                    className="rounded-full bg-[#174d42] px-4 py-2.5 text-sm font-semibold text-white"
                    disabled={saving || editName.trim().length === 0}
                    onClick={() => handleRename(item.id)}
                  >
                    Save
                  </button>
                  <button
                    className="rounded-full border border-[#b8c8c1] px-4 py-2.5 text-sm font-semibold"
                    onClick={() => setEditingId(null)}
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <>
                  <div>
                    <p className="font-semibold">{item.name}</p>
                    <p className="mt-1 text-sm text-[#71827d]">
                      {item.usage_count} linked{" "}
                      {item.usage_count === 1 ? "alumni record" : "alumni records"}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      className="rounded-full border border-[#b8c8c1] px-4 py-2 text-sm font-semibold hover:border-[#174d42]"
                      onClick={() => {
                        setEditingId(item.id);
                        setEditName(item.name);
                      }}
                    >
                      Rename
                    </button>
                    <button
                      className="rounded-full border border-[#dfc1bd] px-4 py-2 text-sm font-semibold text-[#924a43] disabled:cursor-not-allowed disabled:opacity-40"
                      disabled={saving || item.usage_count > 0}
                      onClick={() => handleDelete(item)}
                      title={
                        item.usage_count > 0
                          ? "Rename or reassign linked alumni before deleting."
                          : "Delete this value"
                      }
                    >
                      Delete
                    </button>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
