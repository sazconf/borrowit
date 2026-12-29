"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Plus,
  Package,
  CalendarCheck,
  Heart,
  Pencil,
  Trash2,
  Eye,
  ShieldCheck,
  AlertTriangle,
  Loader2,
  ToggleLeft,
  ToggleRight,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import {
  AVAILABILITY_BADGE_MAP,
  formatIDR,
  RENTAL_STATUS_MAP,
  TIER_SHORT_MAP,
} from "@/lib/constants";
import {
  CatalogEquipmentItem,
  EquipmentCard,
} from "@/components/EquipmentCard";

interface OwnedItem extends CatalogEquipmentItem {
  _count: { rentalRequests: number };
}

export default function MyItemsPage() {
  const { user } = useAuth();
  const [tab, setTab] = useState<"equipment" | "wishlist" | "requests">(
    "equipment"
  );
  const [items, setItems] = useState<OwnedItem[]>([]);
  const [wishlistItems, setWishlistItems] = useState<CatalogEquipmentItem[]>(
    []
  );
  const [incomingOrders, setIncomingOrders] = useState<
    {
      id: string;
      requestCode: string;
      status: string;
      startDate: string;
      endDate: string;
      subtotalPrice: number;
      equipment: { name: string };
      renter: { fullName: string };
    }[]
  >([]);
  const [stats, setStats] = useState({
    totalEquipment: 0,
    availableCount: 0,
    incomingRequestsCount: 0,
  });
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [eqRes, wishRes, reqRes] = await Promise.all([
        fetch("/api/my-equipment", { cache: "no-store" }),
        fetch("/api/wishlist", { cache: "no-store" }),
        fetch("/api/rentals", { cache: "no-store" }),
      ]);
      if (eqRes.ok) {
        const eqData = await eqRes.json();
        setItems(eqData.items ?? []);
        setStats(
          eqData.stats ?? {
            totalEquipment: 0,
            availableCount: 0,
            incomingRequestsCount: 0,
          }
        );
      }
      if (wishRes.ok) {
        const wishData = await wishRes.json();
        setWishlistItems(wishData.items ?? []);
      }
      if (reqRes.ok) {
        const reqData = await reqRes.json();
        setIncomingOrders(reqData.asOwner ?? []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleToggleAvailability = async (item: OwnedItem) => {
    const nextStatus =
      item.availabilityStatus === "AVAILABLE" ? "UNAVAILABLE" : "AVAILABLE";
    setBusyId(item.id);
    try {
      const res = await fetch(`/api/equipment/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ availabilityStatus: nextStatus }),
      });
      if (res.ok) {
        await loadData();
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (item: OwnedItem) => {
    if (!window.confirm(`Remove "${item.name}" from the catalog?`)) return;
    setBusyId(item.id);
    try {
      const res = await fetch(`/api/equipment/${item.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        await loadData();
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleRemoveFromWishlist = (equipmentId: string, next: boolean) => {
    if (!next) {
      setWishlistItems((prev) => prev.filter((i) => i.id !== equipmentId));
    }
  };

  const isVerified = user?.verificationStatus === "VERIFIED";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Owner Dashboard</h1>
          <p className="text-sm text-slate-500">
            Manage your listed campus gear, availability, and saved items.
          </p>
        </div>
        <Link
          href={isVerified ? "/my-items/new" : "/profile"}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-teal-800"
        >
          <Plus className="h-4 w-4" />
          {isVerified ? "Add Equipment" : "Verify KTM to List"}
        </Link>
      </div>

      {/* KTM Verification Gate Notice */}
      {user && !isVerified && (
        <div className="flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
            <div className="text-xs text-amber-900">
              <p className="font-bold">KTM Verification Required to Publish</p>
              <p className="mt-0.5">
                Upload your KTM photo in Profile (or use{" "}
                <strong>Demo: Instant Verify</strong>) before adding equipment.
              </p>
            </div>
          </div>
          <Link
            href="/profile"
            className="shrink-0 rounded-xl bg-amber-600 px-3.5 py-2 text-center text-xs font-bold text-white hover:bg-amber-700"
          >
            Go to Profile
          </Link>
        </div>
      )}

      {/* KPI Cards (matching Lampiran F Screen 5) */}
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
            <Package className="h-4 w-4" />
          </span>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">
            {stats.totalEquipment}
          </p>
          <p className="text-[11px] font-semibold text-slate-500 sm:text-xs">
            My Equipment
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
            <ShieldCheck className="h-4 w-4" />
          </span>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">
            {stats.availableCount}
          </p>
          <p className="text-[11px] font-semibold text-slate-500 sm:text-xs">
            Available Now
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-sky-50 text-sky-700">
            <CalendarCheck className="h-4 w-4" />
          </span>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">
            {stats.incomingRequestsCount}
          </p>
          <p className="text-[11px] font-semibold text-slate-500 sm:text-xs">
            Rental Requests
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-slate-200">
        <button
          type="button"
          onClick={() => setTab("equipment")}
          className={`border-b-2 px-4 py-2.5 text-sm font-semibold transition ${
            tab === "equipment"
              ? "border-teal-700 text-teal-800"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          My Equipment ({items.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("wishlist")}
          className={`inline-flex items-center gap-1.5 border-b-2 px-4 py-2.5 text-sm font-semibold transition ${
            tab === "wishlist"
              ? "border-teal-700 text-teal-800"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <Heart className="h-3.5 w-3.5" />
          Saved ({wishlistItems.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("requests")}
          className={`border-b-2 px-4 py-2.5 text-sm font-semibold transition ${
            tab === "requests"
              ? "border-teal-700 text-teal-800"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          Rental Requests
        </button>
      </div>

      {/* Tab Content */}
      {loading ? (
        <div className="flex min-h-[180px] items-center justify-center text-sm text-slate-500">
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Loading dashboard...
        </div>
      ) : tab === "equipment" ? (
        items.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <p className="text-base font-bold text-slate-900">
              You haven&apos;t listed any equipment yet
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Turn your idle camera, tripod, or projector into extra income.
            </p>
            <Link
              href={isVerified ? "/my-items/new" : "/profile"}
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-800"
            >
              <Plus className="h-4 w-4" />
              {isVerified ? "List Your First Item" : "Verify KTM First"}
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {items.map((item) => {
              const cover =
                item.photos.find((p) => p.isPrimary)?.url ??
                item.photos[0]?.url ??
                "/sample-gear/camera.svg";
              const avail =
                AVAILABILITY_BADGE_MAP[item.availabilityStatus] ??
                AVAILABILITY_BADGE_MAP.AVAILABLE;
              const tier =
                TIER_SHORT_MAP[item.protectionTier] ?? TIER_SHORT_MAP.TIER_1;

              return (
                <div
                  key={item.id}
                  className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={cover}
                    alt={item.name}
                    className="h-28 w-full shrink-0 rounded-xl object-cover sm:h-20 sm:w-28"
                  />
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${avail.className}`}
                      >
                        {avail.label}
                      </span>
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${tier.badgeClass}`}
                      >
                        {tier.short}
                      </span>
                      <span className="text-[11px] font-medium text-slate-400">
                        {item.category.name}
                      </span>
                    </div>
                    <Link
                      href={`/equipment/${item.id}`}
                      className="block truncate text-sm font-bold text-slate-900 hover:text-teal-700"
                    >
                      {item.name}
                    </Link>
                    <p className="text-sm font-extrabold text-teal-800">
                      {formatIDR(item.dailyPrice)}
                      <span className="text-xs font-medium text-slate-500">
                        {" "}
                        / day
                      </span>
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={busyId === item.id}
                      onClick={() => handleToggleAvailability(item)}
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50"
                      title="Toggle availability"
                    >
                      {item.availabilityStatus === "AVAILABLE" ? (
                        <>
                          <ToggleRight className="h-4 w-4 text-emerald-600" />
                          Pause
                        </>
                      ) : (
                        <>
                          <ToggleLeft className="h-4 w-4 text-slate-400" />
                          Activate
                        </>
                      )}
                    </button>
                    <Link
                      href={`/equipment/${item.id}`}
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      View
                    </Link>
                    <Link
                      href={`/my-items/${item.id}/edit`}
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </Link>
                    <button
                      type="button"
                      disabled={busyId === item.id}
                      onClick={() => handleDelete(item)}
                      className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : tab === "wishlist" ? (
        wishlistItems.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <p className="text-base font-bold text-slate-900">
              No saved items yet
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Tap the heart icon on any catalog item to bookmark it here.
            </p>
            <Link
              href="/"
              className="mt-4 inline-flex rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800"
            >
              Browse Catalog
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
            {wishlistItems.map((item) => (
              <EquipmentCard
                key={item.id}
                item={item}
                wishlisted
                onToggleWishlist={handleRemoveFromWishlist}
              />
            ))}
          </div>
        )
      ) : (
        incomingOrders.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <p className="text-base font-bold text-slate-900">
              No incoming rental requests yet
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Student booking requests for your equipment will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {incomingOrders.map((ord) => {
              const st =
                RENTAL_STATUS_MAP[ord.status] ?? RENTAL_STATUS_MAP.PENDING;
              return (
                <Link
                  key={ord.id}
                  href={`/orders/${ord.id}`}
                  className="flex flex-col gap-2 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs transition hover:border-teal-300 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-slate-500">
                        {ord.requestCode}
                      </span>
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${st.badgeClass}`}
                      >
                        {st.label}
                      </span>
                    </div>
                    <p className="mt-1 text-sm font-bold text-slate-900">
                      {ord.equipment.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      Renter: {ord.renter.fullName} •{" "}
                      {ord.startDate.slice(0, 10)} → {ord.endDate.slice(0, 10)}
                    </p>
                  </div>
                  <p className="text-sm font-extrabold text-teal-800">
                    {formatIDR(ord.subtotalPrice)}
                  </p>
                </Link>
              );
            })}
          </div>
        )
      )}
    </div>
  );
}
