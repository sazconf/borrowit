"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  X,
  Calendar,
  Loader2,
  ShieldCheck,
  AlertTriangle,
  Info,
} from "lucide-react";
import {
  COMMISSION_RATE,
  formatIDR,
  PROTECTION_FEE_IDR,
} from "@/lib/constants";
import { useAuth } from "@/components/AuthProvider";

interface RentModalProps {
  equipment: {
    id: string;
    name: string;
    dailyPrice: number;
    protectionTier: string;
    depositAmount: number;
    pickupLocation: string;
  };
  onClose: () => void;
}

function getTodayIso(offsetDays = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().slice(0, 10);
}

export function RentRequestModal({ equipment, onClose }: RentModalProps) {
  const { user } = useAuth();
  const router = useRouter();

  const [startDate, setStartDate] = useState(getTodayIso(0));
  const [endDate, setEndDate] = useState(getTodayIso(1));
  const [renterNotes, setRenterNotes] = useState("");
  const [emergencyContact, setEmergencyContact] = useState(
    user?.emergencyContact || ""
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  if (!user) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
        <div className="w-full max-w-md rounded-3xl bg-white p-6 text-center shadow-xl">
          <h3 className="text-lg font-bold text-slate-900">
            Log in to submit a rental request
          </h3>
          <p className="mt-2 text-sm text-slate-600">
            Use your account or try <strong>1-Click Demo Login</strong> as{" "}
            <em>Demo Renter</em>.
          </p>
          <div className="mt-5 flex justify-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700"
            >
              Cancel
            </button>
            <Link
              href={`/login?next=${encodeURIComponent(`/equipment/${equipment.id}`)}`}
              className="rounded-xl bg-teal-700 px-4 py-2 text-sm font-bold text-white hover:bg-teal-800"
            >
              Go to Login
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (user.verificationStatus !== "VERIFIED") {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
        <div className="w-full max-w-md rounded-3xl bg-white p-6 text-center shadow-xl">
          <AlertTriangle className="mx-auto h-10 w-10 text-amber-600" />
          <h3 className="mt-2 text-lg font-bold text-slate-900">
            KTM Verification Required
          </h3>
          <p className="mt-2 text-sm text-slate-600">
            Upload your KTM photo in Profile (or click{" "}
            <strong>Demo: Instant Verify</strong>) before requesting equipment.
          </p>
          <div className="mt-5 flex justify-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700"
            >
              Close
            </button>
            <Link
              href="/profile"
              className="rounded-xl bg-amber-600 px-4 py-2 text-sm font-bold text-white hover:bg-amber-700"
            >
              Verify KTM Now
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const startMs = new Date(startDate).getTime();
  const endMs = new Date(endDate).getTime();
  const totalDays =
    !Number.isNaN(startMs) && !Number.isNaN(endMs) && endMs >= startMs
      ? Math.floor((endMs - startMs) / (1000 * 60 * 60 * 24)) + 1
      : 0;

  const subtotal = totalDays * equipment.dailyPrice;
  const commissionInfo = Math.round(subtotal * COMMISSION_RATE);
  const totalPayable =
    totalDays > 0 ? subtotal + PROTECTION_FEE_IDR + equipment.depositAmount : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (totalDays < 1 || totalDays > 30) {
      setError("Please select a valid rental period (1–30 days).");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/rentals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          equipmentId: equipment.id,
          startDate,
          endDate,
          renterNotes,
          emergencyContact,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not submit rental request.");
        return;
      }
      router.push(`/orders/${data.rental.id}`);
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/60 p-4 backdrop-blur-xs">
      <div className="my-auto w-full max-w-lg rounded-3xl bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-slate-900">
              Request Rental
            </h3>
            <p className="text-xs text-slate-500">{equipment.name}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {error && (
          <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="flex items-center gap-1 text-xs font-bold text-slate-700">
                <Calendar className="h-3.5 w-3.5 text-teal-700" />
                Start Date
              </label>
              <input
                type="date"
                required
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-teal-600 focus:bg-white focus:outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="flex items-center gap-1 text-xs font-bold text-slate-700">
                <Calendar className="h-3.5 w-3.5 text-teal-700" />
                Return Date
              </label>
              <input
                type="date"
                required
                min={startDate}
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-teal-600 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {equipment.protectionTier === "TIER_3" && (
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700">
                Emergency Contact * (Required for Tier 3 &gt; Rp3jt)
              </label>
              <input
                type="text"
                required
                value={emergencyContact}
                onChange={(e) => setEmergencyContact(e.target.value)}
                placeholder="Parent / Guardian name & phone"
                className="w-full rounded-xl border border-amber-300 bg-amber-50/40 px-3.5 py-2 text-sm focus:border-teal-600 focus:bg-white focus:outline-none"
              />
            </div>
          )}

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700">
              Purpose / Preferred Pickup Time (Optional)
            </label>
            <textarea
              rows={2}
              value={renterNotes}
              onChange={(e) => setRenterNotes(e.target.value)}
              placeholder={`e.g. For video assignment near ${equipment.pickupLocation}, pickup 09:00`}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm focus:border-teal-600 focus:bg-white focus:outline-none"
            />
          </div>

          {/* Transparent Fee Breakdown */}
          <div className="space-y-2 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-xs">
            <div className="flex justify-between text-slate-600">
              <span>
                {formatIDR(equipment.dailyPrice)} × {totalDays} day(s)
              </span>
              <span className="font-semibold text-slate-900">
                {formatIDR(subtotal)}
              </span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Dana Bantu Perbaikan (pass-through)</span>
              <span className="font-semibold text-slate-900">
                {formatIDR(PROTECTION_FEE_IDR)}
              </span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Refundable Security Deposit ({equipment.protectionTier})</span>
              <span className="font-semibold text-slate-900">
                {formatIDR(equipment.depositAmount)}
              </span>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-2 text-sm font-extrabold text-slate-900">
              <span>Total via Demo QRIS</span>
              <span className="text-teal-800">{formatIDR(totalPayable)}</span>
            </div>
            <p className="flex items-start gap-1.5 pt-1 text-[11px] text-slate-500">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-700" />
              Simulated 10% BorrowIT platform commission ({formatIDR(commissionInfo)}
              ) is recorded for KPI tracking; demo QRIS payment is unlocked after
              agreement signing.
            </p>
          </div>

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || totalDays < 1}
              className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-teal-800 disabled:opacity-60"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <ShieldCheck className="h-4 w-4" />
              )}
              Submit Request
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
