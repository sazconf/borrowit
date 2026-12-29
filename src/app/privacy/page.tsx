import Link from "next/link";

export default function PrivacyPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-10">
      <div>
        <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
          UU No. 27 Tahun 2022 (UU PDP) • v1.0
        </span>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">
          Privacy Policy (Kebijakan Privasi)
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Data minimization, automatic KTM/KTP watermarking, access control, and
          demo-mode transparency.
        </p>
      </div>

      <section className="space-y-2 text-sm leading-relaxed text-slate-700">
        <h2 className="text-base font-bold text-slate-900">
          1. Purpose &amp; Data Minimization
        </h2>
        <p>
          In accordance with <strong>UU No. 27 Tahun 2022</strong>, BorrowIT
          collects only the personal data required to run campus equipment
          rentals safely: full name, email, salted/hashed password, WhatsApp
          number, faculty, NIM, emergency contact (for Tier 3 rentals), and
          verification photos.
        </p>
      </section>

      <section className="space-y-2 text-sm leading-relaxed text-slate-700">
        <h2 className="text-base font-bold text-slate-900">
          2. Automatic Watermarking &amp; Access Restriction
        </h2>
        <p>
          Uploaded KTM and KTP verification images are automatically stamped in
          the browser with{" "}
          <strong>&ldquo;Khusus Verifikasi BorrowIT&rdquo;</strong> prior to
          storage to prevent unauthorized reuse. Verification images and
          counterpart WhatsApp numbers are never shown on public catalog pages;
          WhatsApp numbers are shared strictly after a rental request is
          accepted.
        </p>
      </section>

      <section className="space-y-2 text-sm leading-relaxed text-slate-700">
        <h2 className="text-base font-bold text-slate-900">
          3. Retention &amp; Deletion Rights
        </h2>
        <p>
          Inactive identity verification photos are scheduled for periodic
          deletion. Users may request correction or deletion of account data at
          any time, except where transaction records must be retained to resolve
          active disputes or fulfill lawful requests by authorized officials.
        </p>
      </section>

      <section className="space-y-2 text-sm leading-relaxed text-slate-700">
        <h2 className="text-base font-bold text-slate-900">
          4. Demo Mode Transparency
        </h2>
        <p>
          This demo application simulates two external integrations for
          reviewers: (a) photo-based KTM verification with an optional{" "}
          <strong>Demo: Instant Verify</strong> shortcut (no official UMY
          database API), and (b) a dummy <strong>QRIS Check Payment</strong>{" "}
          modal that records <code>PAID_DEMO</code> without charging real money.
        </p>
      </section>

      <div className="border-t border-slate-200 pt-4 text-xs text-slate-500">
        <Link
          href="/terms"
          className="font-semibold text-teal-700 hover:underline"
        >
          Read Terms &amp; Conditions
        </Link>
      </div>
    </article>
  );
}
