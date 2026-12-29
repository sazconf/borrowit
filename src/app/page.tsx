import Link from "next/link";
import {
  Camera,
  Aperture,
  Mic,
  Projector,
  Laptop,
  Cable,
  Tent,
  ShieldCheck,
  FileCheck2,
  Wallet,
  HeartHandshake,
  ArrowRight,
  Search,
  Sparkles,
} from "lucide-react";
import { prisma } from "@/lib/prisma";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Camera,
  Aperture,
  Mic,
  Projector,
  Laptop,
  Cable,
  Tent,
};

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
  });

  const userCount = await prisma.user.count();

  return (
    <div className="space-y-10">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-teal-900 via-teal-800 to-slate-900 px-6 py-10 text-white shadow-sm sm:px-10 sm:py-14">
        <div className="relative z-10 max-w-2xl space-y-5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-teal-100 backdrop-blur">
            <Sparkles className="h-3.5 w-3.5 text-amber-300" />
            UMY Student Community Marketplace • Demo MVP
          </span>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl sm:leading-tight">
            Temukan yang Anda Butuhkan. Sewakan yang Anda Miliki.
          </h1>
          <p className="text-sm text-teal-100 sm:text-base">
            BorrowIT connects students who need temporary cameras, tripods,
            projectors, microphones, and laptops with fellow owners around
            campus — no STNK/motor collateral required.
          </p>

          {/* Mobile & Hero Search */}
          <form
            action="/"
            className="flex flex-col gap-2 pt-1 sm:flex-row sm:items-center"
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                name="q"
                type="search"
                placeholder="Search camera, tripod, mic, projector..."
                className="w-full rounded-xl bg-white py-3 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
            </div>
            <button
              type="submit"
              className="rounded-xl bg-amber-400 px-5 py-3 text-sm font-bold text-slate-900 shadow-sm transition hover:bg-amber-300"
            >
              Search Gear
            </button>
          </form>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-teal-900 transition hover:bg-teal-50"
            >
              Try 1-Click Demo Login
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/profile"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20"
            >
              Verify KTM Photo
            </Link>
          </div>
        </div>
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-teal-400/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 right-20 h-64 w-64 rounded-full bg-amber-400/15 blur-3xl" />
      </section>

      {/* Categories Row */}
      <section className="space-y-4">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900 sm:text-xl">
              Browse by Category
            </h2>
            <p className="text-xs text-slate-500 sm:text-sm">
              {categories.length} equipment categories ready for student rentals
            </p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          {categories.map((cat) => {
            const Icon = ICON_MAP[cat.icon] ?? Camera;
            return (
              <div
                key={cat.id}
                className="group flex flex-col items-center gap-2 rounded-2xl border border-slate-200 bg-white p-4 text-center shadow-xs transition hover:border-teal-300 hover:bg-teal-50/40"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-teal-700 transition group-hover:bg-teal-700 group-hover:text-white">
                  <Icon className="h-5 w-5" />
                </span>
                <span className="text-xs font-semibold text-slate-800 sm:text-sm">
                  {cat.name}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Trust & Safety Highlights (from Proposal Section 3.2, 8.2, 10.2) */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900 sm:text-xl">
          Built for Safer Campus Rentals
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <span className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <h3 className="text-sm font-bold text-slate-900">
              Watermarked KTM Verification
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Every uploaded student ID photo is automatically watermarked{" "}
              <span className="font-medium text-slate-800">
                &ldquo;Khusus Verifikasi BorrowIT&rdquo;
              </span>{" "}
              in line with UU PDP.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <span className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
              <Wallet className="h-5 w-5" />
            </span>
            <h3 className="text-sm font-bold text-slate-900">
              No STNK / Vehicle Collateral
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Tiered refundable deposits (Rp0 / Rp50rb / Rp150rb–250rb) matched
              to equipment value — never holding student motorcycles.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <span className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
              <FileCheck2 className="h-5 w-5" />
            </span>
            <h3 className="text-sm font-bold text-slate-900">
              Digital Rental Agreement
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Dual-party Kesepakatan Sewa Digital (Pasal 1320/1548 KUHPerdata)
              with clear serial, deadline, and damage terms.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <span className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
              <HeartHandshake className="h-5 w-5" />
            </span>
            <h3 className="text-sm font-bold text-slate-900">
              Dana Bantu Perbaikan
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Rp2.000/tx pass-through reserve supporting accidental minor
              repairs up to Rp300.000 with handover/return photo proof.
            </p>
          </div>
        </div>
      </section>

      {/* Milestone 1 Status Card */}
      <section className="rounded-2xl border border-dashed border-teal-300 bg-teal-50/50 p-6 sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1.5">
            <span className="inline-block rounded-full bg-teal-700 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-white">
              Milestone 1 Complete
            </span>
            <h3 className="text-lg font-bold text-slate-900">
              Live Foundation, Auth &amp; KTM Verification Active ({userCount}{" "}
              demo accounts seeded)
            </h3>
            <p className="max-w-2xl text-sm text-slate-600">
              Try registering, using 1-click Demo Login, uploading a KTM photo
              with automatic watermarking, or testing{" "}
              <strong className="text-slate-800">Demo: Instant Verify</strong>.
              Full equipment catalog, search filters, and Owner CRUD launch next
              in <strong className="text-slate-800">Milestone 2</strong>.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <Link
              href="/login"
              className="rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800"
            >
              Open Login
            </Link>
            <Link
              href="/profile"
              className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-50"
            >
              Profile &amp; KTM
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
