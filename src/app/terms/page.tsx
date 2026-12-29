import Link from "next/link";

export default function TermsPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-10">
      <div>
        <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-teal-800">
          BorrowIT MVP v1.0 • Legal Compliance Framework
        </span>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">
          Terms &amp; Conditions (Syarat &amp; Ketentuan)
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          BorrowIT — Marketplace Penyewaan Peralatan Mahasiswa
        </p>
      </div>

      <section className="space-y-2 text-sm leading-relaxed text-slate-700">
        <h2 className="text-base font-bold text-slate-900">
          1. Independent Platform Boundary
        </h2>
        <p>
          BorrowIT operates strictly as an independent intermediary platform
          connecting student equipment owners and renters around the Universitas
          Muhammadiyah Yogyakarta (UMY) campus community. BorrowIT is not an
          official service or affiliation of UMY, does not own the listed
          equipment, and does not provide commercial insurance.
        </p>
      </section>

      <section className="space-y-2 text-sm leading-relaxed text-slate-700">
        <h2 className="text-base font-bold text-slate-900">
          2. Digital Rental Agreement (KUHPerdata)
        </h2>
        <p>
          Accepted rental requests automatically generate a{" "}
          <strong>Kesepakatan Sewa Digital</strong> summarizing verified
          identities, equipment serial/ID code, rental dates, late fees, and
          damage compensation rules aligned with <strong>Pasal 1320</strong>{" "}
          (validity of agreement), <strong>Pasal 1548</strong> (lease/rental
          definition), and <strong>Pasal 1550</strong> (owner duty to hand over
          fit-for-use items) KUHPerdata. Responsibility to care for the item
          shifts to the renter upon handover.
        </p>
      </section>

      <section className="space-y-2 text-sm leading-relaxed text-slate-700">
        <h2 className="text-base font-bold text-slate-900">
          3. Tiered Security Deposit (No Vehicle Documents)
        </h2>
        <p>
          BorrowIT prohibits holding STNK, BPKB, or student motorcycles.
          Protection tiers are calculated automatically from estimated item
          value:
        </p>
        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 font-bold text-slate-600">
              <tr>
                <th className="px-3 py-2">Tier</th>
                <th className="px-3 py-2">Value Range</th>
                <th className="px-3 py-2">Deposit</th>
                <th className="px-3 py-2">Requirement</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <tr>
                <td className="px-3 py-2 font-bold">Tier 1</td>
                <td className="px-3 py-2">&lt; Rp500.000</td>
                <td className="px-3 py-2">Rp0</td>
                <td className="px-3 py-2">Verified KTM + Digital Agreement</td>
              </tr>
              <tr>
                <td className="px-3 py-2 font-bold">Tier 2</td>
                <td className="px-3 py-2">Rp500rb – Rp3jt</td>
                <td className="px-3 py-2">Rp50.000</td>
                <td className="px-3 py-2">KTM + show KTP + photo &amp; video check</td>
              </tr>
              <tr>
                <td className="px-3 py-2 font-bold">Tier 3</td>
                <td className="px-3 py-2">&gt; Rp3.000.000</td>
                <td className="px-3 py-2">Rp150rb–Rp250rb</td>
                <td className="px-3 py-2">KTM + KTP + emergency contact + joint video check</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-2 text-sm leading-relaxed text-slate-700">
        <h2 className="text-base font-bold text-slate-900">
          4. Community Repair Aid (Dana Bantu Perbaikan)
        </h2>
        <p>
          A flat pass-through contribution of <strong>Rp2.000/transaction</strong>{" "}
          is recorded separately from BorrowIT&apos;s simulated 10% commission.
          Accidental minor damage may qualify for assistance up to{" "}
          <strong>Rp300.000</strong> per incident when both HANDOVER and RETURN
          condition evidence are present.
        </p>
      </section>

      <section className="space-y-2 text-sm leading-relaxed text-slate-700">
        <h2 className="text-base font-bold text-slate-900">
          5. 3-Stage Dispute Escalation
        </h2>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>Stage 1 (Day 1–3):</strong> Internal mediation by BorrowIT,
            written notice, and optional temporary account freeze.
          </li>
          <li>
            <strong>Stage 2 (Day 4–7):</strong> Owner may issue a written{" "}
            <em>somasi</em> referencing <strong>Pasal 1243 KUHPerdata</strong>{" "}
            supported by BorrowIT transaction records.
          </li>
          <li>
            <strong>Stage 3 (Day 7+ or intentional misuse):</strong> Permanent
            account ban and structured evidence support under{" "}
            <strong>Pasal 486 / 487 UU No. 1 Tahun 2023 (KUHP Baru)</strong>.
          </li>
        </ul>
      </section>

      <div className="border-t border-slate-200 pt-4 text-xs text-slate-500">
        <Link
          href="/privacy"
          className="font-semibold text-teal-700 hover:underline"
        >
          Read Privacy Policy (UU PDP)
        </Link>
      </div>
    </article>
  );
}
