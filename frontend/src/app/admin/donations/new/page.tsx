"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { AdminShell } from "@/components/AdminShell";
import { createDonation, getDonations } from "@/lib/api";

export default function NewDonationPage() {
  return (
    <AdminShell>
      <DonationForm />
    </AdminShell>
  );
}

function DonationForm() {
  const router = useRouter();
  const [paymentTypes, setPaymentTypes] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getDonations()
      .then((result) => setPaymentTypes(result.options.payment_types))
      .catch((cause) =>
        setError(cause instanceof Error ? cause.message : "Options unavailable."),
      );
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    const form = new FormData(event.currentTarget);

    try {
      await createDonation({
        student_id: Number(form.get("student_id")),
        donation_amount: Number(form.get("donation_amount")),
        payment_type: String(form.get("payment_type")),
        date_donated: String(form.get("date_donated")),
      });
      router.push("/admin/donations");
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not record donation.");
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-5 py-12 sm:px-8">
      <h1 className="display text-4xl font-semibold tracking-[-0.035em]">
        Record a donation
      </h1>
      <p className="mt-3 leading-7 text-[#647a74]">
        Allocate a gift to one alumni student ID. The donation and alumni total
        are updated in the same transaction.
      </p>
      <form className="mt-9 grid gap-5 sm:grid-cols-2" onSubmit={handleSubmit}>
        <label className="grid gap-2 text-sm font-semibold text-[#274a43] sm:col-span-2">
          Student ID
          <input
            className="rounded-xl border border-[#b8c8c1] bg-white px-4 py-3 font-normal outline-none focus:border-[#2b7667] focus:ring-2 focus:ring-[#d5e5dc]"
            inputMode="numeric"
            name="student_id"
            required
          />
        </label>
        <label className="grid gap-2 text-sm font-semibold text-[#274a43]">
          Amount
          <input
            className="rounded-xl border border-[#b8c8c1] bg-white px-4 py-3 font-normal outline-none focus:border-[#2b7667] focus:ring-2 focus:ring-[#d5e5dc]"
            min="0.01"
            name="donation_amount"
            required
            step="0.01"
            type="number"
          />
        </label>
        <label className="grid gap-2 text-sm font-semibold text-[#274a43]">
          Payment type
          <select
            className="rounded-xl border border-[#b8c8c1] bg-white px-4 py-3 font-normal outline-none focus:border-[#2b7667] focus:ring-2 focus:ring-[#d5e5dc]"
            name="payment_type"
            required
          >
            <option value="">Select a type</option>
            {paymentTypes.map((paymentType) => (
              <option key={paymentType} value={paymentType}>
                {paymentType}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-2 text-sm font-semibold text-[#274a43] sm:col-span-2">
          Date received
          <input
            className="rounded-xl border border-[#b8c8c1] bg-white px-4 py-3 font-normal outline-none focus:border-[#2b7667] focus:ring-2 focus:ring-[#d5e5dc]"
            defaultValue={new Date().toISOString().slice(0, 10)}
            max={new Date().toISOString().slice(0, 10)}
            name="date_donated"
            required
            type="date"
          />
        </label>
        {error && (
          <p className="rounded-xl bg-rose-50 p-4 text-sm text-rose-800 sm:col-span-2" role="alert">
            {error}
          </p>
        )}
        <div className="flex justify-end gap-3 border-t border-[#d4ddd8] pt-6 sm:col-span-2">
          <button
            className="rounded-full border border-[#b8c8c1] px-5 py-3 text-sm font-semibold"
            onClick={() => router.push("/admin/donations")}
            type="button"
          >
            Cancel
          </button>
          <button
            className="rounded-full bg-[#174d42] px-5 py-3 text-sm font-semibold text-white disabled:opacity-60"
            disabled={submitting}
            type="submit"
          >
            {submitting ? "Recording..." : "Record donation"}
          </button>
        </div>
      </form>
    </div>
  );
}
