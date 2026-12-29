import Link from "next/link";

export default function TermsPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-10">
      <div>
        <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-teal-800">
          Legal Draft • Expanded in Milestone 4
        </span>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">
          Terms &amp; Conditions
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          BorrowIT — Marketplace Penyewaan Peralatan Mahasiswa
        </p>
      </div>

      <section className="space-y-2 text-sm leading-relaxed text-slate-700">
        <h2 className="text-base font-bold text-slate-900">
          1. Platform Boundary
        </h2>
        <p>
          BorrowIT operates strictly as an independent intermediary platform
          connecting student equipment owners and renters around the UMY campus
          community. BorrowIT is not an official service or affiliation of UMY
          and does not own the listed equipment.
        </p>
      </section>

      <section className="space-y-2 text-sm leading-relaxed text-slate-700">
        <h2 className="text-base font-bold text-slate-900">
          2. Digital Rental Agreement (KUHPerdata)
        </h2>
        <p>
          Accepted rental requests generate a{" "}
          <strong>Kesepakatan Sewa Digital</strong> summarizing item condition,
          serial code, duration, late return fees, and compensation rules in
          alignment with Pasal 1320, Pasal 1548, and Pasal 1550 KUHPerdata.
        </p>
      </section>

      <section className="space-y-2 text-sm leading-relaxed text-slate-700">
        <h2 className="text-base font-bold text-slate-900">
          3. Tiered Security Deposit (No Vehicle Documents)
        </h2>
        <p>
          BorrowIT prohibits holding STNK, BPKB, or student motorcycles. Deposit
          tiers are calculated from equipment estimated value: Tier 1 (&lt;
          Rp500.000: Rp0), Tier 2 (Rp500.000–Rp3.000.000: Rp50.000), and Tier 3
          (&gt; Rp3.000.000: Rp150.000–Rp250.000).
        </p>
      </section>

      <div className="border-t border-slate-200 pt-4 text-xs text-slate-500">
        <Link href="/privacy" className="font-semibold text-teal-700 hover:underline">
          Read Privacy Policy (UU PDP)
        </Link>
      </div>
    </article>
  );
}
