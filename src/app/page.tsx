import { Suspense } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  FileCheck2,
  Wallet,
  HeartHandshake,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { CatalogExplorer } from "@/components/CatalogExplorer";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [categoriesRaw, initialItems, total, user] = await Promise.all([
    prisma.category.findMany({
      orderBy: { name: "asc" },
      include: {
        _count: {
          select: {
            equipments: { where: { isActive: true } },
          },
        },
      },
    }),
    prisma.equipment.findMany({
      where: { isActive: true },
      orderBy: { createdAt: "desc" },
      take: 12,
      include: {
        category: true,
        photos: { orderBy: { sortOrder: "asc" } },
        owner: {
          select: {
            id: true,
            fullName: true,
            faculty: true,
            verificationStatus: true,
          },
        },
      },
    }),
    prisma.equipment.count({ where: { isActive: true } }),
    getCurrentUser(),
  ]);

  let wishlistedIds: string[] = [];
  if (user) {
    const saved = await prisma.wishlist.findMany({
      where: { userId: user.id },
      select: { equipmentId: true },
    });
    wishlistedIds = saved.map((w) => w.equipmentId);
  }

  const categories = categoriesRaw.map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    icon: c.icon,
    equipmentCount: c._count.equipments,
  }));

  return (
    <div className="space-y-10">
      {/* Compact Hero Section */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-teal-900 via-teal-800 to-slate-900 px-6 py-8 text-white shadow-sm sm:px-10 sm:py-10">
        <div className="relative z-10 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl space-y-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-teal-100 backdrop-blur">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              UMY Student Equipment Marketplace • Demo MVP
            </span>
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-4xl sm:leading-tight">
              Temukan yang Anda Butuhkan. Sewakan yang Anda Miliki.
            </h1>
            <p className="text-sm text-teal-100">
              Rent cameras, tripods, microphones, projectors, and laptops from
              verified fellow students around UMY — no STNK/motor collateral.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2.5">
            <a
              href="#catalog"
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-bold text-slate-900 shadow-sm transition hover:bg-amber-300"
            >
              Browse Gear
              <ArrowRight className="h-4 w-4" />
            </a>
            {user ? (
              <Link
                href="/my-items/new"
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20"
              >
                + List Equipment
              </Link>
            ) : (
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20"
              >
                1-Click Demo Login
              </Link>
            )}
          </div>
        </div>
        <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-teal-400/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 right-24 h-56 w-56 rounded-full bg-amber-400/15 blur-3xl" />
      </section>

      {/* Live Equipment Catalog */}
      <Suspense
        fallback={
          <div className="h-64 animate-pulse rounded-3xl bg-slate-200/70" />
        }
      >
        <CatalogExplorer
          categories={categories}
          initialItems={initialItems}
          initialTotal={total}
          initialWishlistedIds={wishlistedIds}
        />
      </Suspense>

      {/* Trust & Safety Highlights */}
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
              Every student ID photo is automatically watermarked{" "}
              <span className="font-medium text-slate-800">
                &ldquo;Khusus Verifikasi BorrowIT&rdquo;
              </span>{" "}
              per UU PDP.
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
              to item value.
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
              with clear deadlines.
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
              repairs up to Rp300.000.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
