"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ClipboardList,
  ArrowRight,
  Loader2,
  Calendar,
  Package,
} from "lucide-react";
import {
  formatIDR,
  PAYMENT_STATUS_MAP,
  RENTAL_STATUS_MAP,
} from "@/lib/constants";

interface OrderListItem {
  id: string;
  requestCode: string;
  startDate: string;
  endDate: string;
  totalDays: number;
  subtotalPrice: number;
  protectionFee: number;
  depositAmount: number;
  paymentStatus: string;
  status: string;
  equipment: {
    id: string;
    name: string;
    category: { name: string };
    photos: { url: string }[];
  };
  renter: { fullName: string };
  owner: { fullName: string };
}

export default function OrdersPage() {
  const [tab, setTab] = useState<"renter" | "owner">("renter");
  const [asRenter, setAsRenter] = useState<OrderListItem[]>([]);
  const [asOwner, setAsOwner] = useState<OrderListItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/rentals", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : { asRenter: [], asOwner: [] }))
      .then((data) => {
        setAsRenter(data.asRenter ?? []);
        setAsOwner(data.asOwner ?? []);
      })
      .finally(() => setLoading(false));
  }, []);

  const activeList = tab === "renter" ? asRenter : asOwner;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Rental Orders &amp; Agreements
          </h1>
          <p className="text-sm text-slate-500">
            Track requests, Digital Rental Agreements, Demo QRIS payments, and
            handover condition evidence.
          </p>
        </div>
        <Link
          href="/"
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-teal-800"
        >
          Browse Equipment
        </Link>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-slate-200">
        <button
          type="button"
          onClick={() => setTab("renter")}
          className={`border-b-2 px-4 py-2.5 text-sm font-semibold transition ${
            tab === "renter"
              ? "border-teal-700 text-teal-800"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          My Rentals ({asRenter.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("owner")}
          className={`border-b-2 px-4 py-2.5 text-sm font-semibold transition ${
            tab === "owner"
              ? "border-teal-700 text-teal-800"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          Incoming Requests ({asOwner.length})
        </button>
      </div>

      {loading ? (
        <div className="flex min-h-[200px] items-center justify-center text-sm text-slate-500">
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Loading orders...
        </div>
      ) : activeList.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <ClipboardList className="mx-auto h-10 w-10 text-slate-400" />
          <p className="mt-3 text-base font-bold text-slate-900">
            {tab === "renter"
              ? "No rental requests yet"
              : "No incoming requests yet"}
          </p>
          <p className="mt-1 text-sm text-slate-500">
            {tab === "renter"
              ? "Browse the catalog and tap Rent Now to try the full Demo QRIS & Agreement flow."
              : "When fellow students request your listed equipment, they will appear here."}
          </p>
          <Link
            href={tab === "renter" ? "/" : "/my-items"}
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800"
          >
            <Package className="h-4 w-4" />
            {tab === "renter" ? "Explore Catalog" : "Manage My Items"}
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {activeList.map((order) => {
            const st =
              RENTAL_STATUS_MAP[order.status] ?? RENTAL_STATUS_MAP.PENDING;
            const pay =
              PAYMENT_STATUS_MAP[order.paymentStatus] ??
              PAYMENT_STATUS_MAP.UNPAID;
            const cover =
              order.equipment.photos[0]?.url ?? "/sample-gear/camera.svg";
            const total =
              order.subtotalPrice + order.protectionFee + order.depositAmount;

            return (
              <Link
                key={order.id}
                href={`/orders/${order.id}`}
                className="group flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs transition hover:border-teal-300 hover:shadow-md sm:flex-row sm:items-center"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={cover}
                  alt={order.equipment.name}
                  className="h-24 w-full shrink-0 rounded-xl object-cover sm:h-20 sm:w-28"
                />
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-slate-500">
                      {order.requestCode}
                    </span>
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${st.badgeClass}`}
                    >
                      {st.label}
                    </span>
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${pay.badgeClass}`}
                    >
                      {pay.label}
                    </span>
                  </div>
                  <h2 className="truncate text-sm font-bold text-slate-900 group-hover:text-teal-800">
                    {order.equipment.name}
                  </h2>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      {order.startDate.slice(0, 10)} →{" "}
                      {order.endDate.slice(0, 10)} ({order.totalDays}d)
                    </span>
                    <span>
                      {tab === "renter"
                        ? `Owner: ${order.owner.fullName}`
                        : `Renter: ${order.renter.fullName}`}
                    </span>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end">
                  <p className="text-base font-extrabold text-teal-800">
                    {formatIDR(total)}
                  </p>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700">
                    Open Order
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
