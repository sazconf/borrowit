"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  ShieldCheck,
  Users,
  Package,
  ClipboardList,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  HeartHandshake,
  TrendingUp,
  Eye,
  EyeOff,
  FileText,
  Loader2,
} from "lucide-react";
import {
  DISPUTE_CATEGORY_LABELS,
  DISPUTE_STATUS_MAP,
  ESCALATION_STAGE_MAP,
  ESCALATION_STAGES,
  formatIDR,
  MAX_REPAIR_AID_IDR,
  VERIFICATION_BADGE_MAP,
} from "@/lib/constants";
import {
  LegalDocumentModal,
  LegalDocDispute,
} from "@/components/LegalDocumentModal";

interface OverviewData {
  kpis: {
    verifiedUsers: number;
    pendingVerifications: number;
    activeListings: number;
    totalRequests: number;
    completedRentals: number;
    openDisputes: number;
    grossRentalValue: number;
    simulatedCommission10Pct: number;
    protectionFundIn: number;
    protectionAidOut: number;
    protectionFundBalance: number;
  };
  users: {
    id: string;
    fullName: string;
    email: string;
    nim: string | null;
    faculty: string | null;
    whatsappNumber: string;
    ktmPhotoUrl: string | null;
    ktpPhotoUrl: string | null;
    verificationStatus: string;
    verificationNote: string | null;
    role: string;
    accountStatus: string;
  }[];
  equipments: {
    id: string;
    name: string;
    dailyPrice: number;
    isActive: boolean;
    availabilityStatus: string;
    protectionTier: string;
    category: { name: string };
    owner: { fullName: string; email: string };
    photos: { url: string }[];
  }[];
  disputes: (LegalDocDispute & {
    status: string;
    resolutionNotes: string | null;
    repairAidRequested: boolean;
    reporter: { fullName: string };
  })[];
}

export function AdminDashboardClient() {
  const [tab, setTab] = useState<
    "verifications" | "disputes" | "listings" | "finance"
  >("verifications");
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [docModal, setDocModal] = useState<{
    mode: "SOMASI" | "POLICE";
    dispute: LegalDocDispute;
  } | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/overview", { cache: "no-store" });
      if (res.ok) {
        setData(await res.json());
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const showToast = (text: string) => {
    setToast(text);
    setTimeout(() => setToast(null), 2600);
  };

  const handleVerifyUser = async (
    userId: string,
    action: "APPROVE" | "REJECT"
  ) => {
    setBusyId(userId);
    try {
      const res = await fetch(`/api/admin/verifications/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      if (res.ok) {
        await load();
        showToast(
          action === "APPROVE"
            ? "Student KTM approved."
            : "Student verification marked for re-upload."
        );
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleListing = async (id: string, isActive: boolean) => {
    setBusyId(id);
    try {
      const res = await fetch(`/api/admin/listings/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive }),
      });
      if (res.ok) {
        await load();
        showToast(isActive ? "Listing restored." : "Listing hidden from catalog.");
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleUpdateDispute = async (
    id: string,
    payload: Record<string, unknown>,
    message: string
  ) => {
    setBusyId(id);
    try {
      const res = await fetch(`/api/admin/disputes/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        await load();
        showToast(message);
      }
    } finally {
      setBusyId(null);
    }
  };

  if (loading || !data) {
    return (
      <div className="flex min-h-[260px] items-center justify-center text-sm text-slate-500">
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        Loading Admin Operations Console...
      </div>
    );
  }

  const { kpis } = data;
  const bepTarget = 69;
  const bepPct = Math.min(100, Math.round((kpis.completedRentals / bepTarget) * 100));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
            <ShieldCheck className="h-3.5 w-3.5" />
            Admin Operations
          </span>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">
            BorrowIT Operations Console
          </h1>
          <p className="text-sm text-slate-500">
            KTM verification queue, 3-stage dispute escalation, listing
            moderation, and KPI tracker.
          </p>
        </div>
      </div>

      {toast && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-800">
          {toast}
        </div>
      )}

      {/* KPI Grid (Proposal Section 12) */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <Users className="h-4 w-4 text-teal-700" />
          <p className="mt-2 text-2xl font-extrabold text-slate-900">
            {kpis.verifiedUsers}
          </p>
          <p className="text-[11px] font-semibold text-slate-500">
            Verified (Target 50)
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <Package className="h-4 w-4 text-sky-700" />
          <p className="mt-2 text-2xl font-extrabold text-slate-900">
            {kpis.activeListings}
          </p>
          <p className="text-[11px] font-semibold text-slate-500">
            Listings (20–30)
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <ClipboardList className="h-4 w-4 text-indigo-700" />
          <p className="mt-2 text-2xl font-extrabold text-slate-900">
            {kpis.totalRequests}
          </p>
          <p className="text-[11px] font-semibold text-slate-500">
            Requests (Target 30)
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <TrendingUp className="h-4 w-4 text-emerald-700" />
          <p className="mt-2 text-2xl font-extrabold text-slate-900">
            {kpis.completedRentals}
          </p>
          <p className="text-[11px] font-semibold text-slate-500">
            Completed (BEP 69)
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <AlertTriangle className="h-4 w-4 text-rose-600" />
          <p className="mt-2 text-2xl font-extrabold text-slate-900">
            {kpis.openDisputes}
          </p>
          <p className="text-[11px] font-semibold text-slate-500">
            Open Disputes
          </p>
        </div>
        <div className="rounded-2xl border border-teal-200 bg-teal-50/50 p-4 shadow-xs">
          <HeartHandshake className="h-4 w-4 text-teal-700" />
          <p className="mt-2 text-lg font-extrabold text-teal-900">
            {formatIDR(kpis.protectionFundBalance)}
          </p>
          <p className="text-[11px] font-semibold text-teal-800">
            Dana Bantu Balance
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="-mx-4 flex gap-2 overflow-x-auto border-b border-slate-200 px-4 sm:mx-0 sm:px-0">
        {[
          {
            id: "verifications" as const,
            label: `KTM Queue (${kpis.pendingVerifications} pending)`,
          },
          { id: "disputes" as const, label: `Disputes (${data.disputes.length})` },
          { id: "listings" as const, label: `Listings (${data.equipments.length})` },
          { id: "finance" as const, label: "Financial & BEP" },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`shrink-0 border-b-2 px-4 py-2.5 text-sm font-semibold transition ${
              tab === t.id
                ? "border-teal-700 text-teal-800"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Verification Queue */}
      {tab === "verifications" && (
        <div className="space-y-3">
          {data.users.map((u) => {
            const badge =
              VERIFICATION_BADGE_MAP[u.verificationStatus] ??
              VERIFICATION_BADGE_MAP.UNVERIFIED;
            return (
              <div
                key={u.id}
                className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center"
              >
                {u.ktmPhotoUrl ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={u.ktmPhotoUrl}
                    alt={`KTM of ${u.fullName}`}
                    className="h-24 w-full shrink-0 rounded-xl border border-slate-200 object-cover sm:w-40"
                  />
                ) : (
                  <div className="flex h-20 w-full shrink-0 items-center justify-center rounded-xl bg-slate-100 text-xs font-medium text-slate-400 sm:w-40">
                    No KTM Uploaded
                  </div>
                )}
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-slate-900">{u.fullName}</span>
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${badge.className}`}
                    >
                      {badge.label}
                    </span>
                    {u.accountStatus !== "ACTIVE" && (
                      <span className="rounded-full bg-rose-600 px-2 py-0.5 text-[10px] font-bold text-white">
                        {u.accountStatus}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500">
                    {u.email} • NIM:{" "}
                    <span className="font-mono">{u.nim || "-"}</span> •{" "}
                    {u.faculty || "-"}
                  </p>
                  {u.verificationNote && (
                    <p className="text-[11px] text-slate-400">
                      {u.verificationNote}
                    </p>
                  )}
                </div>
                {u.role !== "ADMIN" && (
                  <div className="flex shrink-0 gap-2">
                    <button
                      type="button"
                      disabled={busyId === u.id || !u.ktmPhotoUrl}
                      onClick={() => handleVerifyUser(u.id, "APPROVE")}
                      className="inline-flex items-center gap-1 rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-800 disabled:opacity-40"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Approve
                    </button>
                    <button
                      type="button"
                      disabled={busyId === u.id}
                      onClick={() => handleVerifyUser(u.id, "REJECT")}
                      className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100 disabled:opacity-40"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      Reject
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Disputes & 3-Stage Escalation */}
      {tab === "disputes" && (
        <div className="space-y-4">
          {data.disputes.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
              No dispute tickets recorded yet.
            </div>
          ) : (
            data.disputes.map((d) => {
              const stageMeta =
                ESCALATION_STAGE_MAP[d.escalationStage] ??
                ESCALATION_STAGE_MAP.STAGE_1_INTERNAL;
              const stMeta =
                DISPUTE_STATUS_MAP[d.status] ?? DISPUTE_STATUS_MAP.OPEN;
              return (
                <div
                  key={d.id}
                  className="space-y-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-xs"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold text-slate-500">
                          {d.rentalRequest.requestCode}
                        </span>
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${stageMeta.badgeClass}`}
                        >
                          {stageMeta.label} ({stageMeta.window})
                        </span>
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${stMeta.badgeClass}`}
                        >
                          {stMeta.label}
                        </span>
                      </div>
                      <h3 className="mt-1 text-base font-bold text-slate-900">
                        {DISPUTE_CATEGORY_LABELS[d.category] ?? d.category} —{" "}
                        {d.rentalRequest.equipment.name}
                      </h3>
                      <p className="text-xs text-slate-500">
                        Renter: {d.rentalRequest.renter.fullName} (
                        {d.rentalRequest.renter.accountStatus}) • Owner:{" "}
                        {d.rentalRequest.owner.fullName}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => setDocModal({ mode: "SOMASI", dispute: d })}
                        className="inline-flex items-center gap-1 rounded-xl border border-orange-300 bg-orange-50 px-3 py-1.5 text-xs font-bold text-orange-900 hover:bg-orange-100"
                      >
                        <FileText className="h-3.5 w-3.5" />
                        Preview Somasi
                      </button>
                      <button
                        type="button"
                        onClick={() => setDocModal({ mode: "POLICE", dispute: d })}
                        className="inline-flex items-center gap-1 rounded-xl border border-rose-300 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-900 hover:bg-rose-100"
                      >
                        <FileText className="h-3.5 w-3.5" />
                        Police Package
                      </button>
                    </div>
                  </div>

                  <p className="rounded-xl bg-slate-50 p-3 text-xs leading-relaxed text-slate-700">
                    {d.description}
                  </p>

                  {d.repairAidRequested && (
                    <p className="text-xs font-semibold text-teal-800">
                      Dana Bantu Perbaikan requested:{" "}
                      {formatIDR(d.repairAidAmount ?? 0)} (max{" "}
                      {formatIDR(MAX_REPAIR_AID_IDR)})
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
                    {ESCALATION_STAGES.map((stage) => (
                      <button
                        key={stage}
                        type="button"
                        disabled={busyId === d.id || d.escalationStage === stage}
                        onClick={() =>
                          handleUpdateDispute(
                            d.id,
                            {
                              escalationStage: stage,
                              status:
                                stage === "STAGE_1_INTERNAL"
                                  ? "UNDER_REVIEW"
                                  : "ESCALATED",
                              renterAccountAction:
                                stage === "STAGE_3_POLICE"
                                  ? "BAN"
                                  : stage === "STAGE_1_INTERNAL"
                                    ? "NONE"
                                    : "FREEZE",
                            },
                            `Dispute moved to ${ESCALATION_STAGE_MAP[stage].label}.`
                          )
                        }
                        className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                      >
                        Set {stage.replace("STAGE_", "Stage ").replace("_", " ")}
                      </button>
                    ))}
                    <button
                      type="button"
                      disabled={busyId === d.id || d.status === "RESOLVED"}
                      onClick={() =>
                        handleUpdateDispute(
                          d.id,
                          {
                            status: "RESOLVED",
                            resolveRental: true,
                            renterAccountAction: "RESTORE",
                            resolutionNotes: "Resolved by Admin mediation.",
                          },
                          "Dispute resolved and equipment restored to AVAILABLE."
                        )
                      }
                      className="inline-flex items-center gap-1 rounded-xl bg-emerald-700 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-800 disabled:opacity-40"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Mark Resolved
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Listing Moderation */}
      {tab === "listings" && (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Equipment</th>
                <th className="px-4 py-3">Owner</th>
                <th className="px-4 py-3">Price / Day</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.equipments.map((eq) => (
                <tr key={eq.id}>
                  <td className="px-4 py-3 font-semibold text-slate-900">
                    {eq.name}
                    <span className="block text-[10px] font-normal text-slate-500">
                      {eq.category.name} • {eq.protectionTier}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {eq.owner.fullName}
                  </td>
                  <td className="px-4 py-3 font-semibold text-slate-800">
                    {formatIDR(eq.dailyPrice)}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        eq.isActive
                          ? "bg-emerald-50 text-emerald-800"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {eq.isActive ? eq.availabilityStatus : "HIDDEN"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      disabled={busyId === eq.id}
                      onClick={() => handleToggleListing(eq.id, !eq.isActive)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      {eq.isActive ? (
                        <>
                          <EyeOff className="h-3.5 w-3.5" />
                          Hide
                        </>
                      ) : (
                        <>
                          <Eye className="h-3.5 w-3.5" />
                          Restore
                        </>
                      )}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Financial & BEP Tab */}
      {tab === "finance" && (
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
            <h2 className="text-base font-bold text-slate-900">
              Operational BEP Progress (Simulation)
            </h2>
            <p className="text-xs text-slate-500">
              Proposal Section 7.1: Fixed cost Rp551.000/mo, Variable
              Rp2.000/tx, 10% commission on avg Rp100.000 rental → BEP at{" "}
              <strong>69 completed rentals/month</strong>.
            </p>
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold">
                <span>{kpis.completedRentals} completed</span>
                <span>Target: {bepTarget} / mo ({bepPct}%)</span>
              </div>
              <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-teal-700 transition-all"
                  style={{ width: `${Math.max(4, bepPct)}%` }}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 pt-2 text-xs">
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-slate-500">Gross Rental Value</p>
                <p className="mt-1 text-base font-extrabold text-slate-900">
                  {formatIDR(kpis.grossRentalValue)}
                </p>
              </div>
              <div className="rounded-xl bg-teal-50 p-3">
                <p className="text-teal-700">Simulated 10% Commission</p>
                <p className="mt-1 text-base font-extrabold text-teal-900">
                  {formatIDR(kpis.simulatedCommission10Pct)}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-teal-200 bg-teal-50/50 p-6 space-y-3">
            <h2 className="text-base font-bold text-teal-950">
              Pass-Through Dana Bantu Perbaikan
            </h2>
            <p className="text-xs text-teal-900/80">
              Rp2.000/tx iuran perlindungan is tracked separately from BorrowIT
              commission revenue (max assistance Rp300.000 per verified minor
              damage incident).
            </p>
            <div className="space-y-2 rounded-2xl bg-white p-4 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-600">Collected (PAID_DEMO)</span>
                <span className="font-bold text-emerald-700">
                  +{formatIDR(kpis.protectionFundIn)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Disbursed (Resolved Aid)</span>
                <span className="font-bold text-rose-700">
                  -{formatIDR(kpis.protectionAidOut)}
                </span>
              </div>
              <div className="flex justify-between border-t border-slate-100 pt-2 text-sm font-extrabold">
                <span>Reserve Balance</span>
                <span className="text-teal-800">
                  {formatIDR(kpis.protectionFundBalance)}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {docModal && (
        <LegalDocumentModal
          mode={docModal.mode}
          dispute={docModal.dispute}
          onClose={() => setDocModal(null)}
        />
      )}
    </div>
  );
}
