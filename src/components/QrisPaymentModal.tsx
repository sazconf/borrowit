"use client";

import React, { useMemo, useState } from "react";
import { CheckCircle2, Loader2, QrCode, ShieldCheck, X } from "lucide-react";
import { formatIDR } from "@/lib/constants";

function hashCode(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

// Deterministic decorative QR matrix representing the BorrowIT demo QRIS code
function DummyQrSvg({ seed }: { seed: string }) {
  const cells = useMemo(() => {
    const size = 21;
    const grid: boolean[][] = Array.from({ length: size }, () =>
      Array(size).fill(false)
    );
    const drawFinder = (r0: number, c0: number) => {
      for (let r = 0; r < 7; r++) {
        for (let c = 0; c < 7; c++) {
          const border = r === 0 || r === 6 || c === 0 || c === 6;
          const inner = r >= 2 && r <= 4 && c >= 2 && c <= 4;
          grid[r0 + r][c0 + c] = border || inner;
        }
      }
    };
    drawFinder(0, 0);
    drawFinder(0, size - 7);
    drawFinder(size - 7, 0);

    let h = hashCode(seed);
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const inTopLeft = r < 8 && c < 8;
        const inTopRight = r < 8 && c >= size - 8;
        const inBottomLeft = r >= size - 8 && c < 8;
        if (inTopLeft || inTopRight || inBottomLeft) continue;
        h = hashCode(`${h}-${r}-${c}-${seed}`);
        grid[r][c] = h % 2 === 0;
      }
    }
    return grid;
  }, [seed]);

  return (
    <svg
      viewBox="0 0 21 21"
      className="h-48 w-48 rounded-xl bg-white p-2 shadow-inner"
      shapeRendering="crispEdges"
      aria-label="Simulated BorrowIT QRIS code"
    >
      {cells.map((row, r) =>
        row.map((on, c) =>
          on ? (
            <rect
              key={`${r}-${c}`}
              x={c}
              y={r}
              width={1}
              height={1}
              fill="#0f172a"
            />
          ) : null
        )
      )}
    </svg>
  );
}

export function QrisPaymentModal({
  rentalId,
  requestCode,
  equipmentName,
  subtotalPrice,
  protectionFee,
  depositAmount,
  onPaid,
  onClose,
}: {
  rentalId: string;
  requestCode: string;
  equipmentName: string;
  subtotalPrice: number;
  protectionFee: number;
  depositAmount: number;
  onPaid: () => void;
  onClose: () => void;
}) {
  const totalAmount = subtotalPrice + protectionFee + depositAmount;
  const [status, setStatus] = useState<"idle" | "checking" | "paid">("idle");
  const [error, setError] = useState("");

  const handleCheckPayment = async () => {
    setError("");
    setStatus("checking");
    try {
      await new Promise((r) => setTimeout(r, 950));
      const res = await fetch(`/api/rentals/${rentalId}/pay-demo`, {
        method: "POST",
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Payment verification failed.");
        setStatus("idle");
        return;
      }
      setStatus("paid");
      setTimeout(() => {
        onPaid();
      }, 900);
    } catch {
      setError("Network error while checking demo payment.");
      setStatus("idle");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/65 p-4 backdrop-blur-xs">
      <div className="w-full max-w-sm overflow-hidden rounded-3xl bg-white shadow-2xl">
        {/* QRIS Header */}
        <div className="flex items-center justify-between bg-gradient-to-r from-rose-700 to-rose-600 px-5 py-3.5 text-white">
          <div className="flex items-center gap-2">
            <QrCode className="h-5 w-5" />
            <div>
              <p className="text-sm font-extrabold tracking-wide">
                QRIS • BorrowIT
              </p>
              <p className="text-[10px] text-rose-100">
                Simulated Demo Payment (No Real Charge)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-white/80 hover:bg-white/15 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-5 text-center">
          {status === "paid" ? (
            <div className="space-y-3 py-6">
              <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                <CheckCircle2 className="h-9 w-9" />
              </span>
              <h3 className="text-lg font-extrabold text-slate-900">
                Payment Verified!
              </h3>
              <p className="text-xs text-slate-600">
                Demo QRIS transaction <strong>{requestCode}</strong> marked{" "}
                <code className="rounded bg-emerald-50 px-1.5 py-0.5 text-emerald-800">
                  PAID_DEMO
                </code>
                . Unlocking handover check...
              </p>
            </div>
          ) : (
            <>
              <div>
                <p className="text-xs font-semibold text-slate-500">
                  Order <span className="font-mono">{requestCode}</span>
                </p>
                <p className="mt-0.5 truncate text-xs text-slate-500">
                  {equipmentName}
                </p>
                <p className="mt-1 text-2xl font-extrabold text-slate-900">
                  {formatIDR(totalAmount)}
                </p>
              </div>

              <div className="mx-auto inline-flex flex-col items-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 p-3">
                <DummyQrSvg seed={`${requestCode}-${totalAmount}`} />
                <span className="mt-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  NMID: ID-DEMO-BORROWIT-UMY
                </span>
              </div>

              <div className="space-y-1 rounded-xl bg-slate-50 p-3 text-left text-[11px] text-slate-600">
                <div className="flex justify-between">
                  <span>Rental Subtotal</span>
                  <span className="font-semibold text-slate-800">
                    {formatIDR(subtotalPrice)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Protection Fee (Dana Bantu)</span>
                  <span className="font-semibold text-slate-800">
                    {formatIDR(protectionFee)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Refundable Deposit</span>
                  <span className="font-semibold text-slate-800">
                    {formatIDR(depositAmount)}
                  </span>
                </div>
              </div>

              {error && (
                <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                  {error}
                </p>
              )}

              <button
                type="button"
                disabled={status === "checking"}
                onClick={handleCheckPayment}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-teal-700 px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-teal-800 disabled:opacity-70"
              >
                {status === "checking" ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Checking Demo QRIS Status...
                  </>
                ) : (
                  <>
                    <ShieldCheck className="h-4 w-4" />
                    Check Payment
                  </>
                )}
              </button>
              <p className="text-[10px] text-slate-400">
                Click &ldquo;Check Payment&rdquo; to simulate instant QRIS
                confirmation for reviewers.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
