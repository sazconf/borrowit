"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Heart,
  MapPin,
  ShieldCheck,
  Tag,
  CalendarClock,
  Info,
  Pencil,
  CheckCircle2,
  X,
} from "lucide-react";
import {
  AVAILABILITY_BADGE_MAP,
  calculateProtectionTier,
  CONDITION_LABEL_MAP,
  formatIDR,
  PROTECTION_FEE_IDR,
} from "@/lib/constants";
import { useAuth } from "@/components/AuthProvider";

interface DetailProps {
  equipment: {
    id: string;
    name: string;
    description: string;
    condition: string;
    serialNumber: string | null;
    dailyPrice: number;
    estimatedValue: number;
    protectionTier: string;
    depositAmount: number;
    pickupLocation: string;
    availabilityStatus: string;
    category: { id: string; name: string; slug: string };
    photos: { id: string; url: string; isPrimary: boolean; sortOrder: number }[];
    owner: {
      id: string;
      fullName: string;
      faculty: string | null;
      verificationStatus: string;
    };
  };
  initialWishlisted: boolean;
}

export function EquipmentDetailClient({
  equipment,
  initialWishlisted,
}: DetailProps) {
  const { user } = useAuth();
  const router = useRouter();
  const photos =
    equipment.photos.length > 0
      ? equipment.photos
      : [{ id: "fallback", url: "/sample-gear/camera.svg", isPrimary: true, sortOrder: 0 }];

  const [photoIdx, setPhotoIdx] = useState(0);
  const [wishlisted, setWishlisted] = useState(initialWishlisted);
  const [savingWish, setSavingWish] = useState(false);
  const [rentPreviewOpen, setRentPreviewOpen] = useState(false);

  const avail =
    AVAILABILITY_BADGE_MAP[equipment.availabilityStatus] ??
    AVAILABILITY_BADGE_MAP.AVAILABLE;
  const tierInfo = calculateProtectionTier(equipment.estimatedValue);
  const isOwner = user?.id === equipment.owner.id;
  const isAvailable = equipment.availabilityStatus === "AVAILABLE";

  const handleToggleWishlist = async () => {
    if (!user) {
      router.push(`/login?next=${encodeURIComponent(`/equipment/${equipment.id}`)}`);
      return;
    }
    setSavingWish(true);
    try {
      const res = await fetch("/api/wishlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ equipmentId: equipment.id }),
      });
      if (res.ok) {
        const data = await res.json();
        setWishlisted(Boolean(data.wishlisted));
      }
    } finally {
      setSavingWish(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Breadcrumb Bar */}
      <div className="flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 transition hover:text-teal-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Catalog
        </Link>
        <div className="flex items-center gap-2">
          {isOwner && (
            <Link
              href={`/my-items/${equipment.id}/edit`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Pencil className="h-3.5 w-3.5" />
              Edit Listing
            </Link>
          )}
          <button
            type="button"
            disabled={savingWish}
            onClick={handleToggleWishlist}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
              wishlisted
                ? "border-rose-200 bg-rose-50 text-rose-700"
                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            <Heart className={`h-4 w-4 ${wishlisted ? "fill-rose-500 text-rose-500" : ""}`} />
            {wishlisted ? "Saved" : "Save"}
          </button>
        </div>
      </div>

      {/* Main 2-Column Layout */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Photo Gallery */}
        <div className="space-y-3 lg:col-span-7">
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-slate-200 bg-slate-100 shadow-xs">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photos[photoIdx]?.url}
              alt={`${equipment.name} photo ${photoIdx + 1}`}
              className="h-full w-full object-cover"
            />
            {photos.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setPhotoIdx((i) => (i - 1 + photos.length) % photos.length)
                  }
                  aria-label="Previous photo"
                  className="absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-slate-800 shadow-sm hover:bg-white"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() => setPhotoIdx((i) => (i + 1) % photos.length)}
                  aria-label="Next photo"
                  className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-slate-800 shadow-sm hover:bg-white"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
                <span className="absolute bottom-3 right-3 rounded-full bg-slate-900/75 px-2.5 py-0.5 text-xs font-semibold text-white">
                  {photoIdx + 1} / {photos.length}
                </span>
              </>
            )}
          </div>

          {photos.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {photos.map((p, idx) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPhotoIdx(idx)}
                  className={`relative h-16 w-20 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                    idx === photoIdx
                      ? "border-teal-700"
                      : "border-transparent opacity-70 hover:opacity-100"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={p.url}
                    alt={`Thumbnail ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}

          {/* Description Card */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="text-base font-bold text-slate-900">Description</h2>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-600">
              {equipment.description}
            </p>
            <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4 text-xs sm:grid-cols-3">
              <div>
                <p className="font-semibold text-slate-400">Condition</p>
                <p className="mt-0.5 font-bold text-slate-800">
                  {CONDITION_LABEL_MAP[equipment.condition] ?? equipment.condition}
                </p>
              </div>
              <div>
                <p className="font-semibold text-slate-400">Estimated Value</p>
                <p className="mt-0.5 font-bold text-slate-800">
                  {formatIDR(equipment.estimatedValue)}
                </p>
              </div>
              <div>
                <p className="font-semibold text-slate-400">Serial / ID Code</p>
                <p className="mt-0.5 font-mono font-bold text-slate-800">
                  {equipment.serialNumber || "Recorded at handover"}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Pricing, Protection Tier, Owner & CTA */}
        <div className="space-y-4 lg:col-span-5">
          <div className="sticky top-20 space-y-4">
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-bold text-teal-800">
                  {equipment.category.name}
                </span>
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${avail.className}`}
                >
                  {avail.label}
                </span>
              </div>

              <h1 className="mt-3 text-xl font-extrabold text-slate-900 sm:text-2xl">
                {equipment.name}
              </h1>

              <div className="mt-4 flex items-baseline gap-1">
                <span className="text-3xl font-extrabold text-teal-800">
                  {formatIDR(equipment.dailyPrice)}
                </span>
                <span className="text-sm font-medium text-slate-500">
                  / day
                </span>
              </div>

              <div className="mt-4 space-y-2 border-y border-slate-100 py-4 text-sm text-slate-700">
                <div className="flex items-center gap-2.5">
                  <MapPin className="h-4 w-4 shrink-0 text-teal-700" />
                  <span>{equipment.pickupLocation}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Tag className="h-4 w-4 shrink-0 text-teal-700" />
                  <span>
                    Protection Fee (pass-through):{" "}
                    <strong>{formatIDR(PROTECTION_FEE_IDR)} / tx</strong>
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <CalendarClock className="h-4 w-4 shrink-0 text-teal-700" />
                  <span>Flexible daily campus pickup &amp; return</span>
                </div>
              </div>

              {/* Owner Card */}
              <div className="mt-4 flex items-center gap-3 rounded-2xl bg-slate-50 p-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-teal-700 text-sm font-bold text-white">
                  {equipment.owner.fullName.charAt(0).toUpperCase()}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <p className="truncate text-sm font-bold text-slate-900">
                      {equipment.owner.fullName}
                    </p>
                    {equipment.owner.verificationStatus === "VERIFIED" && (
                      <CheckCircle2
                        className="h-4 w-4 shrink-0 text-emerald-600"
                        aria-label="KTM Verified"
                      />
                    )}
                  </div>
                  <p className="truncate text-xs text-slate-500">
                    {equipment.owner.faculty || "UMY Student Owner"}
                  </p>
                </div>
              </div>

              {/* Primary CTA */}
              <div className="mt-5">
                {isOwner ? (
                  <Link
                    href={`/my-items/${equipment.id}/edit`}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-bold text-white transition hover:bg-slate-800"
                  >
                    <Pencil className="h-4 w-4" />
                    Manage Your Listing
                  </Link>
                ) : (
                  <button
                    type="button"
                    disabled={!isAvailable}
                    onClick={() => setRentPreviewOpen(true)}
                    className="flex w-full items-center justify-center rounded-xl bg-teal-700 px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-600"
                  >
                    {isAvailable ? "Rent Now" : "Currently Unavailable"}
                  </button>
                )}
              </div>
            </div>

            {/* Protection Tier Breakdown Card */}
            <div className="rounded-3xl border border-teal-200 bg-teal-50/50 p-5">
              <div className="flex items-center gap-2 text-sm font-bold text-teal-900">
                <ShieldCheck className="h-5 w-5 text-teal-700" />
                {tierInfo.label}
              </div>
              <p className="mt-2 text-xs leading-relaxed text-teal-900/80">
                {tierInfo.requirements}
              </p>
              <div className="mt-3 flex items-center justify-between rounded-xl bg-white px-3.5 py-2.5 text-xs">
                <span className="font-semibold text-slate-600">
                  Refundable Security Deposit
                </span>
                <span className="font-extrabold text-slate-900">
                  {formatIDR(equipment.depositAmount)}
                </span>
              </div>
              <p className="mt-2 flex items-center gap-1.5 text-[11px] text-teal-800">
                <Info className="h-3.5 w-3.5 shrink-0" />
                No STNK, BPKB, or student motorcycle collateral required.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Milestone 3 Rent Now Preview Modal */}
      {rentPreviewOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                  Coming in Milestone 3
                </span>
                <h3 className="mt-2 text-lg font-bold text-slate-900">
                  Rental Request &amp; Demo QRIS
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setRentPreviewOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              In <strong>Milestone 3</strong>, clicking{" "}
              <strong>Rent Now</strong> on <strong>{equipment.name}</strong>{" "}
              opens the date-picker checkout with cost breakdown (
              {formatIDR(equipment.dailyPrice)}/day +{" "}
              {formatIDR(PROTECTION_FEE_IDR)} protection fee +{" "}
              {formatIDR(equipment.depositAmount)} deposit), dual-party Digital
              Rental Agreement, and the simulated{" "}
              <strong>QRIS Check Payment</strong> modal.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRentPreviewOpen(false)}
                className="rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
