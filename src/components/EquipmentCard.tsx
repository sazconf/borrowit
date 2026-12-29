"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Heart, MapPin, ShieldCheck } from "lucide-react";
import {
  AVAILABILITY_BADGE_MAP,
  formatIDR,
  TIER_SHORT_MAP,
} from "@/lib/constants";
import { useAuth } from "@/components/AuthProvider";

export interface CatalogEquipmentItem {
  id: string;
  name: string;
  dailyPrice: number;
  pickupLocation: string;
  availabilityStatus: string;
  protectionTier: string;
  condition: string;
  category: { id: string; name: string; slug: string };
  photos: { id: string; url: string; isPrimary: boolean }[];
  owner: {
    id: string;
    fullName: string;
    faculty: string | null;
    verificationStatus: string;
  };
}

export function EquipmentCard({
  item,
  wishlisted,
  onToggleWishlist,
}: {
  item: CatalogEquipmentItem;
  wishlisted: boolean;
  onToggleWishlist?: (equipmentId: string, next: boolean) => void;
}) {
  const { user } = useAuth();
  const router = useRouter();
  const [saving, setSaving] = useState(false);

  const cover =
    item.photos.find((p) => p.isPrimary)?.url ??
    item.photos[0]?.url ??
    "/sample-gear/camera.svg";

  const avail =
    AVAILABILITY_BADGE_MAP[item.availabilityStatus] ??
    AVAILABILITY_BADGE_MAP.AVAILABLE;
  const tier = TIER_SHORT_MAP[item.protectionTier] ?? TIER_SHORT_MAP.TIER_1;

  const handleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      router.push(`/login?next=${encodeURIComponent("/")}`);
      return;
    }
    if (saving) return;
    setSaving(true);
    try {
      const res = await fetch("/api/wishlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ equipmentId: item.id }),
      });
      if (res.ok) {
        const data = await res.json();
        onToggleWishlist?.(item.id, Boolean(data.wishlisted));
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <Link
      href={`/equipment/${item.id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition hover:-translate-y-0.5 hover:border-teal-300 hover:shadow-md"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={cover}
          alt={item.name}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
        />
        <span
          className={`absolute left-2.5 top-2.5 rounded-full border px-2 py-0.5 text-[10px] font-bold shadow-xs backdrop-blur ${avail.className}`}
        >
          {avail.label}
        </span>
        <button
          type="button"
          onClick={handleWishlist}
          disabled={saving}
          aria-label={wishlisted ? "Remove from wishlist" : "Save to wishlist"}
          className={`absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full border bg-white/90 shadow-xs backdrop-blur transition active:scale-95 ${
            wishlisted
              ? "border-rose-200 text-rose-500"
              : "border-slate-200 text-slate-500 hover:text-rose-500"
          }`}
        >
          <Heart className={`h-4 w-4 ${wishlisted ? "fill-rose-500" : ""}`} />
        </button>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-3 sm:p-3.5">
        <div className="flex items-center justify-between gap-2 text-[11px]">
          <span className="font-semibold text-teal-700">
            {item.category.name}
          </span>
          <span
            className={`rounded-full border px-1.5 py-0.5 text-[9px] font-bold ${tier.badgeClass}`}
          >
            {tier.short}
          </span>
        </div>

        <h3 className="line-clamp-2 text-sm font-bold leading-snug text-slate-900 group-hover:text-teal-800">
          {item.name}
        </h3>

        <div className="mt-auto space-y-1.5 pt-1">
          <p className="text-sm font-extrabold text-slate-900 sm:text-base">
            {formatIDR(item.dailyPrice)}
            <span className="text-xs font-medium text-slate-500"> / day</span>
          </p>
          <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500">
            <span className="flex min-w-0 items-center gap-1 truncate">
              <MapPin className="h-3 w-3 shrink-0" />
              <span className="truncate">{item.pickupLocation}</span>
            </span>
            {item.owner.verificationStatus === "VERIFIED" && (
              <ShieldCheck
                className="h-3.5 w-3.5 shrink-0 text-emerald-600"
                aria-label="KTM Verified Owner"
              />
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
