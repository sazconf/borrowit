"use client";

import React, { useState } from "react";
import { AlertTriangle, HeartHandshake, Loader2, X } from "lucide-react";
import {
  DISPUTE_CATEGORIES,
  DISPUTE_CATEGORY_LABELS,
  formatIDR,
  MAX_REPAIR_AID_IDR,
} from "@/lib/constants";

export function DisputeModal({
  rentalId,
  requestCode,
  onCreated,
  onClose,
}: {
  rentalId: string;
  requestCode: string;
  onCreated: () => void;
  onClose: () => void;
}) {
  const [category, setCategory] = useState<string>("DAMAGE");
  const [description, setDescription] = useState("");
  const [repairAidRequested, setRepairAidRequested] = useState(false);
  const [repairAidAmount, setRepairAidAmount] = useState("75000");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch(`/api/rentals/${rentalId}/disputes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category,
          description,
          repairAidRequested,
          repairAidAmount: repairAidRequested ? Number(repairAidAmount) : null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not submit dispute report.");
        return;
      }
      onCreated();
    } catch {
      setError("Network error while submitting report.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
      <div className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-100 text-rose-700">
              <AlertTriangle className="h-5 w-5" />
            </span>
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                Report Issue / Dispute
              </h3>
              <p className="text-xs text-slate-500">
                Order <span className="font-mono">{requestCode}</span> • Starts
                at Stage 1 Mediation (Day 1–3)
              </p>
            </div>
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
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700">
              Issue Category *
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:bg-white focus:outline-none"
            >
              {DISPUTE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {DISPUTE_CATEGORY_LABELS[cat]}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700">
              Description &amp; Chronology *
            </label>
            <textarea
              required
              minLength={10}
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Explain what happened, compare with handover proof, and note any missing accessories or repair estimates..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="space-y-3 rounded-2xl border border-teal-200 bg-teal-50/50 p-4">
            <label className="flex cursor-pointer items-start gap-2.5 text-xs font-semibold text-teal-900">
              <input
                type="checkbox"
                checked={repairAidRequested}
                onChange={(e) => setRepairAidRequested(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-teal-300 text-teal-700"
              />
              <span className="flex items-center gap-1.5">
                <HeartHandshake className="h-4 w-4 shrink-0 text-teal-700" />
                Request Dana Bantu Perbaikan (max {formatIDR(MAX_REPAIR_AID_IDR)})
              </span>
            </label>

            {repairAidRequested && (
              <div className="space-y-1 pl-6">
                <label className="text-[11px] font-semibold text-teal-800">
                  Estimated Minor Repair Amount (Rp)
                </label>
                <input
                  type="number"
                  min={0}
                  max={MAX_REPAIR_AID_IDR}
                  step={5000}
                  value={repairAidAmount}
                  onChange={(e) => setRepairAidAmount(e.target.value)}
                  className="w-full rounded-xl border border-teal-200 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                />
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-5 py-2 text-sm font-bold text-white hover:bg-rose-700 disabled:opacity-60"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Submit Dispute
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
