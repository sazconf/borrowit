import Link from "next/link";
import { ShieldCheck, ArrowRight } from "lucide-react";

export default function AdminPlaceholderPage() {
  return (
    <div className="mx-auto max-w-2xl rounded-3xl border border-amber-200 bg-white p-8 text-center shadow-xs">
      <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
        <ShieldCheck className="h-7 w-7" />
      </span>
      <h1 className="text-xl font-bold text-slate-900">
        Admin Operations Console
      </h1>
      <p className="mt-2 text-sm text-slate-600">
        Role-protected Admin route verified! The KTM verification queue, listing
        moderation, 3-stage dispute escalation (printable Somasi &amp; Police
        evidence package), and KPI dashboard arrive in{" "}
        <strong>Milestone 4</strong>.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
        >
          Back to Home
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
