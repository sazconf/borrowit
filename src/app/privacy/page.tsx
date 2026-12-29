import Link from "next/link";

export default function PrivacyPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-10">
      <div>
        <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
          UU No. 27 Tahun 2022 • Expanded in Milestone 4
        </span>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">
          Privacy Policy (UU PDP)
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Data minimization, identity watermarking, and demo-mode transparency.
        </p>
      </div>

      <section className="space-y-2 text-sm leading-relaxed text-slate-700">
        <h2 className="text-base font-bold text-slate-900">
          1. Data Minimization
        </h2>
        <p>
          BorrowIT collects only the data necessary to coordinate safe campus
          rentals: name, email, hashed password, WhatsApp number, faculty, NIM,
          and verification photos.
        </p>
      </section>

      <section className="space-y-2 text-sm leading-relaxed text-slate-700">
        <h2 className="text-base font-bold text-slate-900">
          2. KTM / KTP Watermarking
        </h2>
        <p>
          Every uploaded identity image is automatically stamped in the browser
          with <strong>&ldquo;Khusus Verifikasi BorrowIT&rdquo;</strong> to
          prevent misuse. Verification images are restricted to the owning user
          and Admin operations reviewers.
        </p>
      </section>

      <section className="space-y-2 text-sm leading-relaxed text-slate-700">
        <h2 className="text-base font-bold text-slate-900">
          3. Demo Mode Notice
        </h2>
        <p>
          In this demo build, student verification uses uploaded photo review
          (or the optional Demo Instant Verify button) with no connection to an
          official UMY student database.
        </p>
      </section>

      <div className="border-t border-slate-200 pt-4 text-xs text-slate-500">
        <Link href="/terms" className="font-semibold text-teal-700 hover:underline">
          Read Terms &amp; Conditions
        </Link>
      </div>
    </article>
  );
}
