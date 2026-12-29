"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  ClipboardCopy,
  FileCheck2,
  Loader2,
  MessageCircle,
  QrCode,
  ShieldCheck,
  Sparkles,
  Upload,
  XCircle,
  Check,
  AlertTriangle,
} from "lucide-react";
import {
  buildWhatsAppLink,
  DISPUTE_CATEGORY_LABELS,
  DISPUTE_STATUS_MAP,
  ESCALATION_STAGE_MAP,
  formatIDR,
  PAYMENT_STATUS_MAP,
  RENTAL_STATUS_MAP,
} from "@/lib/constants";
import { compressEquipmentImage } from "@/lib/image-upload";
import { QrisPaymentModal } from "@/components/QrisPaymentModal";
import { DisputeModal } from "@/components/DisputeModal";

export interface FullRentalOrder {
  id: string;
  requestCode: string;
  startDate: string;
  endDate: string;
  totalDays: number;
  dailyPriceSnapshot: number;
  subtotalPrice: number;
  commissionAmount: number;
  protectionFee: number;
  depositAmount: number;
  paymentStatus: string;
  paymentMethod: string;
  paidAt: string | null;
  status: string;
  renterNotes: string | null;
  rejectionReason: string | null;
  handoverAt: string | null;
  returnedAt: string | null;
  completedAt: string | null;
  equipment: {
    id: string;
    name: string;
    pickupLocation: string;
    protectionTier: string;
    serialNumber: string | null;
    category: { name: string };
    photos: { url: string }[];
  };
  renter: {
    id: string;
    fullName: string;
    faculty: string | null;
    nim: string | null;
    verificationStatus: string;
    whatsappNumber: string | null;
    emergencyContact: string | null;
  };
  owner: {
    id: string;
    fullName: string;
    faculty: string | null;
    nim: string | null;
    verificationStatus: string;
    whatsappNumber: string | null;
  };
  agreement: {
    id: string;
    agreementVersion: string;
    termsSummary: string;
    lateFeePerDay: number;
    damagePolicy: string;
    renterAcceptedAt: string | null;
    ownerAcceptedAt: string | null;
  } | null;
  evidences: {
    id: string;
    stage: string;
    mediaUrl: string;
    notes: string | null;
    createdAt: string;
    uploadedBy: { id: string; fullName: string };
  }[];
  disputes: {
    id: string;
    category: string;
    escalationStage: string;
    status: string;
    description: string;
  }[];
}

const STEPS = [
  "Requested",
  "Accepted",
  "Agreement & QRIS",
  "Handover / Return",
  "Completed",
];

function generateSampleEvidenceUrl(stage: "HANDOVER" | "RETURN", itemName: string): string {
  const canvas = document.createElement("canvas");
  canvas.width = 720;
  canvas.height = 460;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "/sample-gear/camera.svg";

  ctx.fillStyle = stage === "HANDOVER" ? "#0f766e" : "#1e3a8a";
  ctx.fillRect(0, 0, 720, 460);
  ctx.fillStyle = "rgba(255,255,255,0.12)";
  ctx.fillRect(36, 36, 648, 388);
  ctx.fillStyle = "#ffffff";
  ctx.font = "700 32px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(
    stage === "HANDOVER" ? "HANDOVER CONDITION CHECK" : "RETURN CONDITION CHECK",
    360,
    185
  );
  ctx.font = "600 22px sans-serif";
  ctx.fillStyle = "#ccfbf1";
  ctx.fillText(itemName.slice(0, 40), 360, 235);
  ctx.font = "500 16px monospace";
  ctx.fillStyle = "#fde68a";
  ctx.fillText(`Verified Demo Proof • ${new Date().toLocaleString("id-ID")}`, 360, 290);
  ctx.fillStyle = "#e2e8f0";
  ctx.font = "500 15px sans-serif";
  ctx.fillText("All accessories & body inspected cleanly.", 360, 340);

  return canvas.toDataURL("image/jpeg", 0.8);
}

export function OrderDetailClient({
  initialRental,
  currentUserId,
  currentUserRole,
}: {
  initialRental: FullRentalOrder;
  currentUserId: string;
  currentUserRole: string;
}) {
  const router = useRouter();
  const evidenceFileRef = useRef<HTMLInputElement>(null);

  const [rental, setRental] = useState<FullRentalOrder>(initialRental);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );
  const [rejectReason, setRejectReason] = useState("");
  const [showRejectBox, setShowRejectBox] = useState(false);
  const [agreeChecked, setAgreeChecked] = useState(false);
  const [qrisOpen, setQrisOpen] = useState(false);
  const [disputeOpen, setDisputeOpen] = useState(false);
  const [copiedWa, setCopiedWa] = useState(false);

  const [evidenceStage, setEvidenceStage] = useState<"HANDOVER" | "RETURN">(
    "HANDOVER"
  );
  const [evidenceNotes, setEvidenceNotes] = useState("");

  const isRenter = rental.renter.id === currentUserId;
  const isOwner = rental.owner.id === currentUserId;
  const isAdmin = currentUserRole === "ADMIN";

  const st = RENTAL_STATUS_MAP[rental.status] ?? RENTAL_STATUS_MAP.PENDING;
  const pay =
    PAYMENT_STATUS_MAP[rental.paymentStatus] ?? PAYMENT_STATUS_MAP.UNPAID;
  const totalPayable =
    rental.subtotalPrice + rental.protectionFee + rental.depositAmount;
  const bothSigned = Boolean(
    rental.agreement?.renterAcceptedAt && rental.agreement?.ownerAcceptedAt
  );

  const currentStep = (() => {
    if (rental.status === "COMPLETED") return 4;
    if (rental.status === "ACTIVE_RENTAL" || rental.status === "RETURNED")
      return 3;
    if (rental.status === "ACCEPTED") {
      return rental.paymentStatus === "PAID_DEMO" ? 3 : 2;
    }
    return 0;
  })();

  const refreshRental = async () => {
    const res = await fetch(`/api/rentals/${rental.id}`, { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      setRental(data.rental);
    }
    router.refresh();
  };

  const runAction = async (
    action: string,
    extra?: Record<string, unknown>,
    successMsg?: string
  ) => {
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch(`/api/rentals/${rental.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, ...extra }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMsg({ type: "err", text: data.error || "Action failed." });
        return;
      }
      setRental(data.rental);
      setShowRejectBox(false);
      if (successMsg) setMsg({ type: "ok", text: successMsg });
      router.refresh();
    } catch {
      setMsg({ type: "err", text: "Network error." });
    } finally {
      setBusy(false);
    }
  };

  const handleSignAgreement = async (demoSignBoth = false) => {
    if (!demoSignBoth && !agreeChecked) {
      setMsg({
        type: "err",
        text: "Please tick the agreement checkbox first.",
      });
      return;
    }
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch(`/api/rentals/${rental.id}/agreement`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ demoSignBoth }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMsg({ type: "err", text: data.error || "Signing failed." });
        return;
      }
      await refreshRental();
      setMsg({
        type: "ok",
        text: demoSignBoth
          ? "Both parties signed (Demo Mode)! Simulated QRIS payment is now unlocked."
          : "Your digital agreement signature has been recorded.",
      });
    } finally {
      setBusy(false);
    }
  };

  const submitEvidence = async (
    stage: "HANDOVER" | "RETURN",
    mediaUrl: string
  ) => {
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch(`/api/rentals/${rental.id}/evidence`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stage, mediaUrl, notes: evidenceNotes }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMsg({ type: "err", text: data.error || "Evidence upload failed." });
        return;
      }
      setEvidenceNotes("");
      await refreshRental();
      setMsg({
        type: "ok",
        text:
          stage === "HANDOVER"
            ? "Handover evidence saved — rental is now ACTIVE!"
            : "Return evidence saved — ready for owner confirmation.",
      });
    } finally {
      setBusy(false);
    }
  };

  const handleEvidenceFile = async (file: File | undefined) => {
    if (!file) return;
    try {
      const compressed = await compressEquipmentImage(file);
      await submitEvidence(evidenceStage, compressed);
    } catch (err) {
      setMsg({
        type: "err",
        text: err instanceof Error ? err.message : "Could not read photo.",
      });
    }
  };

  const counterpartPhone = isRenter
    ? rental.owner.whatsappNumber
    : rental.renter.whatsappNumber;
  const counterpartName = isRenter
    ? rental.owner.fullName
    : rental.renter.fullName;
  const waMessage = `Hi ${counterpartName}, regarding BorrowIT order ${rental.requestCode} (${rental.equipment.name}, ${rental.startDate.slice(0, 10)} to ${rental.endDate.slice(0, 10)}). Let's confirm meetup near ${rental.equipment.pickupLocation}.`;

  const handleCopyWa = async () => {
    await navigator.clipboard.writeText(waMessage);
    setCopiedWa(true);
    setTimeout(() => setCopiedWa(false), 1800);
  };

  const handoverEvidences = rental.evidences.filter(
    (e) => e.stage === "HANDOVER"
  );
  const returnEvidences = rental.evidences.filter((e) => e.stage === "RETURN");
  const cover =
    rental.equipment.photos[0]?.url ?? "/sample-gear/camera.svg";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          href="/orders"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-teal-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Orders
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-xs font-bold text-slate-500">
            {rental.requestCode}
          </span>
          <span
            className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${st.badgeClass}`}
          >
            {st.label}
          </span>
          <span
            className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${pay.badgeClass}`}
          >
            {pay.label}
          </span>
        </div>
      </div>

      {/* Progress Stepper */}
      {!["REJECTED", "CANCELLED"].includes(rental.status) && (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex min-w-[520px] items-center justify-between">
            {STEPS.map((label, idx) => {
              const done = idx <= currentStep;
              return (
                <React.Fragment key={label}>
                  <div className="flex items-center gap-2">
                    <span
                      className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
                        done
                          ? "bg-teal-700 text-white"
                          : "bg-slate-100 text-slate-400"
                      }`}
                    >
                      {done ? <Check className="h-4 w-4" /> : idx + 1}
                    </span>
                    <span
                      className={`text-xs font-semibold ${
                        done ? "text-slate-900" : "text-slate-400"
                      }`}
                    >
                      {label}
                    </span>
                  </div>
                  {idx < STEPS.length - 1 && (
                    <div
                      className={`mx-2 h-0.5 flex-1 ${
                        idx < currentStep ? "bg-teal-700" : "bg-slate-200"
                      }`}
                    />
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>
      )}

      {msg && (
        <div
          className={`rounded-2xl border px-4 py-3 text-sm font-medium ${
            msg.type === "ok"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-rose-200 bg-rose-50 text-rose-800"
          }`}
        >
          {msg.text}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Main Workflow Column */}
        <div className="space-y-5 lg:col-span-8">
          {/* 1. Pending Owner Review */}
          {rental.status === "PENDING" && (
            <div className="rounded-3xl border border-amber-200 bg-amber-50/60 p-6 space-y-4">
              <h2 className="text-base font-bold text-slate-900">
                {isOwner
                  ? "Review Incoming Rental Request"
                  : "Waiting for Owner Approval"}
              </h2>
              <p className="text-sm text-slate-700">
                {isOwner
                  ? `${rental.renter.fullName} requested ${rental.totalDays} day(s) starting ${rental.startDate.slice(0, 10)}. Accepting generates the Digital Rental Agreement.`
                  : "The equipment owner will accept or reject your request. You can also use the demo shortcut below to continue on one device."}
              </p>

              {(isOwner || isAdmin) && (
                <div className="space-y-3">
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        runAction(
                          "ACCEPT",
                          undefined,
                          "Request accepted! Digital Rental Agreement generated."
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-teal-800 disabled:opacity-60"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      Accept Request
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => setShowRejectBox((v) => !v)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-rose-300 bg-white px-4 py-2.5 text-sm font-semibold text-rose-700 hover:bg-rose-50"
                    >
                      <XCircle className="h-4 w-4" />
                      Reject
                    </button>
                  </div>

                  {showRejectBox && (
                    <div className="flex flex-col gap-2 sm:flex-row">
                      <input
                        type="text"
                        value={rejectReason}
                        onChange={(e) => setRejectReason(e.target.value)}
                        placeholder="Reason for rejecting (e.g. already booked offline)"
                        className="flex-1 rounded-xl border border-rose-200 bg-white px-3.5 py-2 text-sm focus:outline-none"
                      />
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() =>
                          runAction(
                            "REJECT",
                            { rejectionReason: rejectReason },
                            "Request rejected."
                          )
                        }
                        className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-bold text-white hover:bg-rose-700"
                      >
                        Confirm Reject
                      </button>
                    </div>
                  )}
                </div>
              )}

              {isRenter && (
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      runAction(
                        "DEMO_ACCEPT",
                        undefined,
                        "Demo Mode: Simulated Owner Accept complete!"
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-white px-4 py-2.5 text-sm font-bold text-amber-900 shadow-xs hover:bg-amber-100 disabled:opacity-60"
                  >
                    <Sparkles className="h-4 w-4" />
                    Demo: Simulate Owner Accept
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      runAction("CANCEL", undefined, "Request cancelled.")
                    }
                    className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    Cancel Request
                  </button>
                </div>
              )}
            </div>
          )}

          {rental.status === "REJECTED" && (
            <div className="rounded-3xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-900">
              <p className="font-bold">Request Rejected by Owner</p>
              <p className="mt-1">
                Reason: {rental.rejectionReason || "Not specified"}
              </p>
            </div>
          )}

          {/* 2. Digital Rental Agreement */}
          {rental.agreement && (
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <FileCheck2 className="h-5 w-5 text-teal-700" />
                  <h2 className="text-base font-bold text-slate-900">
                    Kesepakatan Sewa Digital (v{rental.agreement.agreementVersion})
                  </h2>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                    bothSigned
                      ? "bg-emerald-50 text-emerald-800"
                      : "bg-amber-50 text-amber-800"
                  }`}
                >
                  {bothSigned ? "Fully Signed" : "Awaiting Signatures"}
                </span>
              </div>

              <pre className="whitespace-pre-wrap rounded-2xl border border-slate-100 bg-slate-50 p-4 font-sans text-xs leading-relaxed text-slate-700">
                {rental.agreement.termsSummary}
              </pre>
              <p className="text-xs leading-relaxed text-slate-600">
                <strong className="text-slate-800">Damage &amp; Late Policy:</strong>{" "}
                {rental.agreement.damagePolicy}
              </p>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <p className="font-bold text-slate-700">
                    Renter ({rental.renter.fullName})
                  </p>
                  <p className="mt-1 text-slate-500">
                    {rental.agreement.renterAcceptedAt
                      ? `Signed ${new Date(rental.agreement.renterAcceptedAt).toLocaleString("id-ID")}`
                      : "Pending signature"}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <p className="font-bold text-slate-700">
                    Owner ({rental.owner.fullName})
                  </p>
                  <p className="mt-1 text-slate-500">
                    {rental.agreement.ownerAcceptedAt
                      ? `Signed ${new Date(rental.agreement.ownerAcceptedAt).toLocaleString("id-ID")}`
                      : "Pending signature"}
                  </p>
                </div>
              </div>

              {!bothSigned && (
                <div className="space-y-3 pt-1">
                  <label className="flex cursor-pointer items-start gap-2 text-xs text-slate-700">
                    <input
                      type="checkbox"
                      checked={agreeChecked}
                      onChange={(e) => setAgreeChecked(e.target.checked)}
                      className="mt-0.5 h-4 w-4 rounded border-slate-300 text-teal-700"
                    />
                    <span>
                      I agree to this digital rental summary under Pasal 1320,
                      1548, and 1550 KUHPerdata.
                    </span>
                  </label>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleSignAgreement(false)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2 text-xs font-bold text-white hover:bg-teal-800 disabled:opacity-60"
                    >
                      Agree &amp; Sign
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleSignAgreement(true)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2 text-xs font-bold text-amber-900 hover:bg-amber-100 disabled:opacity-60"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      Demo: Sign Both Parties
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 3. Simulated QRIS Payment Card */}
          {rental.status === "ACCEPTED" && bothSigned && (
            <div className="rounded-3xl border border-rose-200 bg-gradient-to-br from-rose-50 to-white p-6 shadow-xs">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                  <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-0.5 text-[11px] font-bold text-rose-800">
                    <QrCode className="h-3.5 w-3.5" />
                    Simulated QRIS Demo
                  </span>
                  <h2 className="text-base font-bold text-slate-900">
                    {rental.paymentStatus === "PAID_DEMO"
                      ? "Payment Confirmed (Demo QRIS)"
                      : "Complete Demo QRIS Payment"}
                  </h2>
                  <p className="text-xs text-slate-600">
                    {rental.paymentStatus === "PAID_DEMO"
                      ? `Paid on ${rental.paidAt ? new Date(rental.paidAt).toLocaleString("id-ID") : "just now"}. You may now upload Handover Condition Evidence.`
                      : `Total payable: ${formatIDR(totalPayable)} (no real money is charged).`}
                  </p>
                </div>
                {rental.paymentStatus !== "PAID_DEMO" && (isRenter || isAdmin) && (
                  <button
                    type="button"
                    onClick={() => setQrisOpen(true)}
                    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-rose-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-rose-700"
                  >
                    <QrCode className="h-4 w-4" />
                    Pay with QRIS (Demo)
                  </button>
                )}
              </div>
            </div>
          )}

          {/* 4. Handover & Return Evidence */}
          {rental.paymentStatus === "PAID_DEMO" &&
            !["CANCELLED", "REJECTED"].includes(rental.status) && (
              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-base font-bold text-slate-900">
                      Handover &amp; Return Condition Check
                    </h2>
                    <p className="text-xs text-slate-500">
                      Timestamped photo proof protects both parties and enables
                      Dana Bantu Perbaikan claims.
                    </p>
                  </div>
                </div>

                {/* Upload Controls when ACCEPTED / ACTIVE_RENTAL */}
                {["ACCEPTED", "ACTIVE_RENTAL"].includes(rental.status) && (
                  <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-800">
                        Upload{" "}
                        {rental.status === "ACCEPTED" ? "HANDOVER" : "RETURN"}{" "}
                        Evidence
                      </span>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => {
                          const stage =
                            rental.status === "ACCEPTED"
                              ? "HANDOVER"
                              : "RETURN";
                          submitEvidence(
                            stage,
                            generateSampleEvidenceUrl(stage, rental.equipment.name)
                          );
                        }}
                        className="inline-flex items-center gap-1 rounded-xl border border-teal-200 bg-white px-3 py-1.5 text-xs font-semibold text-teal-800 hover:bg-teal-50 disabled:opacity-60"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        Use Sample{" "}
                        {rental.status === "ACCEPTED" ? "Handover" : "Return"}{" "}
                        Photo
                      </button>
                    </div>
                    <input
                      type="text"
                      value={evidenceNotes}
                      onChange={(e) => setEvidenceNotes(e.target.value)}
                      placeholder="Condition notes (e.g. body clean, 2 batteries & bag included)"
                      className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs focus:border-teal-600 focus:outline-none"
                    />
                    <input
                      ref={evidenceFileRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleEvidenceFile(e.target.files?.[0])}
                    />
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => {
                        setEvidenceStage(
                          rental.status === "ACCEPTED" ? "HANDOVER" : "RETURN"
                        );
                        evidenceFileRef.current?.click();
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2 text-xs font-bold text-white hover:bg-teal-800 disabled:opacity-60"
                    >
                      {busy ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Upload className="h-3.5 w-3.5" />
                      )}
                      Upload Condition Photo
                    </button>
                  </div>
                )}

                {/* Side-by-side Proof Gallery */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                      Handover Proof ({handoverEvidences.length})
                    </p>
                    {handoverEvidences.length === 0 ? (
                      <div className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-xs text-slate-400">
                        Not uploaded yet
                      </div>
                    ) : (
                      handoverEvidences.map((ev) => (
                        <div
                          key={ev.id}
                          className="overflow-hidden rounded-xl border border-slate-200"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={ev.mediaUrl}
                            alt="Handover proof"
                            className="aspect-[16/10] w-full object-cover"
                          />
                          <p className="bg-slate-50 px-3 py-1.5 text-[11px] text-slate-600">
                            {ev.notes || "Inspected cleanly at pickup."}
                          </p>
                        </div>
                      ))
                    )}
                  </div>

                  <div className="space-y-2">
                    <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                      Return Proof ({returnEvidences.length})
                    </p>
                    {returnEvidences.length === 0 ? (
                      <div className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-xs text-slate-400">
                        Not uploaded yet
                      </div>
                    ) : (
                      returnEvidences.map((ev) => (
                        <div
                          key={ev.id}
                          className="overflow-hidden rounded-xl border border-slate-200"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={ev.mediaUrl}
                            alt="Return proof"
                            className="aspect-[16/10] w-full object-cover"
                          />
                          <p className="bg-slate-50 px-3 py-1.5 text-[11px] text-slate-600">
                            {ev.notes || "Returned and inspected."}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Confirm Completion */}
                {rental.status === "RETURNED" && (
                  <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
                    {(isOwner || isAdmin) ? (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() =>
                          runAction(
                            "COMPLETE",
                            undefined,
                            "Rental completed! Equipment is back to AVAILABLE."
                          )
                        }
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-800 disabled:opacity-60"
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        Confirm Clean Return &amp; Complete
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() =>
                          runAction(
                            "DEMO_COMPLETE",
                            undefined,
                            "Demo Mode: Rental completed and gear restored to AVAILABLE!"
                          )
                        }
                        className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-sm font-bold text-amber-900 hover:bg-amber-100 disabled:opacity-60"
                      >
                        <Sparkles className="h-4 w-4" />
                        Demo: Complete Order
                      </button>
                    )}
                  </div>
                )}

                {["ACTIVE_RENTAL", "RETURNED"].includes(rental.status) && (
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                    <p className="flex items-center gap-1.5 text-[11px] text-slate-500">
                      <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
                      Damage, late return, or missing accessory?
                    </p>
                    <button
                      type="button"
                      onClick={() => setDisputeOpen(true)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100"
                    >
                      <AlertTriangle className="h-3.5 w-3.5" />
                      Report Issue / Dispute
                    </button>
                  </div>
                )}

                {rental.disputes.length > 0 && (
                  <div className="space-y-2 border-t border-slate-100 pt-4">
                    <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                      Dispute Reports ({rental.disputes.length})
                    </p>
                    {rental.disputes.map((d) => {
                      const stageMeta =
                        ESCALATION_STAGE_MAP[d.escalationStage] ??
                        ESCALATION_STAGE_MAP.STAGE_1_INTERNAL;
                      const stMeta =
                        DISPUTE_STATUS_MAP[d.status] ?? DISPUTE_STATUS_MAP.OPEN;
                      return (
                        <div
                          key={d.id}
                          className="rounded-2xl border border-rose-200 bg-rose-50/40 p-3.5 text-xs"
                        >
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-bold text-slate-900">
                              {DISPUTE_CATEGORY_LABELS[d.category] ?? d.category}
                            </span>
                            <span
                              className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${stageMeta.badgeClass}`}
                            >
                              {stageMeta.label}
                            </span>
                            <span
                              className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${stMeta.badgeClass}`}
                            >
                              {stMeta.label}
                            </span>
                          </div>
                          <p className="mt-1.5 text-slate-700">{d.description}</p>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
        </div>

        {/* Right Summary Column */}
        <div className="space-y-4 lg:col-span-4">
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
            <div className="flex gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={cover}
                alt={rental.equipment.name}
                className="h-16 w-20 shrink-0 rounded-xl object-cover"
              />
              <div className="min-w-0">
                <p className="text-[11px] font-semibold text-teal-700">
                  {rental.equipment.category.name}
                </p>
                <Link
                  href={`/equipment/${rental.equipment.id}`}
                  className="line-clamp-2 text-sm font-bold text-slate-900 hover:text-teal-700"
                >
                  {rental.equipment.name}
                </Link>
              </div>
            </div>

            <div className="space-y-2 border-y border-slate-100 py-3 text-xs text-slate-600">
              <div className="flex justify-between">
                <span>Dates</span>
                <span className="font-semibold text-slate-900">
                  {rental.startDate.slice(0, 10)} → {rental.endDate.slice(0, 10)}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Subtotal ({rental.totalDays}d)</span>
                <span className="font-semibold text-slate-900">
                  {formatIDR(rental.subtotalPrice)}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Dana Bantu Perbaikan</span>
                <span className="font-semibold text-slate-900">
                  {formatIDR(rental.protectionFee)}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Refundable Deposit</span>
                <span className="font-semibold text-slate-900">
                  {formatIDR(rental.depositAmount)}
                </span>
              </div>
              <div className="flex justify-between pt-1 text-sm font-extrabold text-slate-900">
                <span>Total Payable</span>
                <span className="text-teal-800">{formatIDR(totalPayable)}</span>
              </div>
            </div>

            <p className="flex items-center gap-1.5 text-[11px] text-slate-500">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-teal-700" />
              Simulated 10% commission recorded:{" "}
              <strong>{formatIDR(rental.commissionAmount)}</strong>
            </p>
          </div>

          {/* WhatsApp Coordination Card */}
          {counterpartPhone && (
            <div className="rounded-3xl border border-emerald-200 bg-emerald-50/50 p-5 space-y-3">
              <div className="flex items-center gap-2 text-sm font-bold text-emerald-900">
                <MessageCircle className="h-4 w-4 text-emerald-700" />
                Coordinate Meetup via WhatsApp
              </div>
              <p className="text-xs text-emerald-900/80">
                Contact <strong>{counterpartName}</strong> to arrange campus
                pickup/return at {rental.equipment.pickupLocation}.
              </p>
              <div className="flex flex-col gap-2">
                <a
                  href={buildWhatsAppLink(counterpartPhone, waMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
                >
                  <MessageCircle className="h-4 w-4" />
                  Open WhatsApp Chat
                </a>
                <button
                  type="button"
                  onClick={handleCopyWa}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-emerald-300 bg-white px-4 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-50"
                >
                  <ClipboardCopy className="h-3.5 w-3.5" />
                  {copiedWa ? "Copied Message!" : "Copy Meetup Message"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Simulated QRIS Modal */}
      {qrisOpen && (
        <QrisPaymentModal
          rentalId={rental.id}
          requestCode={rental.requestCode}
          equipmentName={rental.equipment.name}
          subtotalPrice={rental.subtotalPrice}
          protectionFee={rental.protectionFee}
          depositAmount={rental.depositAmount}
          onClose={() => setQrisOpen(false)}
          onPaid={async () => {
            setQrisOpen(false);
            await refreshRental();
            setMsg({
              type: "ok",
              text: "Demo QRIS Payment verified (PAID_DEMO)! Upload handover photo to activate rental.",
            });
          }}
        />
      )}

      {/* Dispute / Dana Bantu Perbaikan Modal */}
      {disputeOpen && (
        <DisputeModal
          rentalId={rental.id}
          requestCode={rental.requestCode}
          onClose={() => setDisputeOpen(false)}
          onCreated={async () => {
            setDisputeOpen(false);
            await refreshRental();
            setMsg({
              type: "ok",
              text: "Dispute ticket submitted (Stage 1 Internal Mediation) and queued in Admin Operations.",
            });
          }}
        />
      )}
    </div>
  );
}
