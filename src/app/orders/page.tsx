import Link from "next/link";
import { ClipboardList, ArrowRight } from "lucide-react";

export default function OrdersPlaceholderPage() {
  return (
    <div className="mx-auto max-w-2xl rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-xs">
      <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-50 text-sky-700">
        <ClipboardList className="h-7 w-7" />
      </span>
      <h1 className="text-xl font-bold text-slate-900">
        Rental Orders &amp; Agreements
      </h1>
      <p className="mt-2 text-sm text-slate-600">
        Protected route active! Rental requests, Digital Rental Agreements,
        simulated QRIS payment modal (dummy QR + Check Payment), WhatsApp
        deep-links, and handover/return evidence arrive in{" "}
        <strong>Milestone 3</strong>.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          href="/profile"
          className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-800"
        >
          View Profile
          <ArrowRight className="h-4 w-4" />
        </Link>
        <Link
          href="/"
          className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          Back to Home
        </Link>
      </div>
    </div>
  );
}
