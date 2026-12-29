"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Camera,
  Aperture,
  Mic,
  Projector,
  Laptop,
  Cable,
  Tent,
  LayoutGrid,
  Search,
  SlidersHorizontal,
  RotateCcw,
  Loader2,
  Heart,
} from "lucide-react";
import {
  CatalogEquipmentItem,
  EquipmentCard,
} from "@/components/EquipmentCard";
import { useAuth } from "@/components/AuthProvider";

interface CategorySummary {
  id: string;
  name: string;
  slug: string;
  icon: string;
  equipmentCount: number;
}

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Camera,
  Aperture,
  Mic,
  Projector,
  Laptop,
  Cable,
  Tent,
};

export function CatalogExplorer({
  categories,
  initialItems,
  initialTotal,
  initialWishlistedIds,
}: {
  categories: CategorySummary[];
  initialItems: CatalogEquipmentItem[];
  initialTotal: number;
  initialWishlistedIds: string[];
}) {
  const { user } = useAuth();
  const searchParams = useSearchParams();
  const urlQuery = searchParams.get("q") || "";

  const [items, setItems] = useState<CatalogEquipmentItem[]>(initialItems);
  const [total, setTotal] = useState(initialTotal);
  const [wishlistedIds, setWishlistedIds] = useState<string[]>(
    initialWishlistedIds
  );
  const [loading, setLoading] = useState(false);

  const [q, setQ] = useState(urlQuery);
  const [category, setCategory] = useState("all");
  const [tier, setTier] = useState("ALL");
  const [maxPrice, setMaxPrice] = useState("");
  const [sort, setSort] = useState("newest");
  const [availableOnly, setAvailableOnly] = useState(false);
  const [savedOnly, setSavedOnly] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(Math.ceil(initialTotal / 12));

  useEffect(() => {
    setQ(urlQuery);
  }, [urlQuery]);

  const fetchCatalog = useCallback(
    async (opts?: { pageOverride?: number; append?: boolean }) => {
      const targetPage = opts?.pageOverride ?? 1;
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (q.trim()) params.set("q", q.trim());
        if (category !== "all") params.set("category", category);
        if (tier !== "ALL") params.set("tier", tier);
        if (maxPrice.trim()) params.set("maxPrice", maxPrice.trim());
        if (sort !== "newest") params.set("sort", sort);
        if (availableOnly) params.set("availableOnly", "true");
        if (savedOnly) params.set("savedOnly", "true");
        params.set("page", String(targetPage));
        params.set("limit", "12");

        const res = await fetch(`/api/equipment?${params.toString()}`, {
          cache: "no-store",
        });
        if (!res.ok) return;
        const data = await res.json();
        setItems((prev) =>
          opts?.append ? [...prev, ...(data.items ?? [])] : (data.items ?? [])
        );
        setTotal(data.total ?? 0);
        setPage(data.page ?? targetPage);
        setTotalPages(data.totalPages ?? 1);
        setWishlistedIds(data.wishlistedIds ?? []);
      } finally {
        setLoading(false);
      }
    },
    [q, category, tier, maxPrice, sort, availableOnly, savedOnly]
  );

  // Sync when filters change
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchCatalog({ pageOverride: 1, append: false });
    }, 180);
    return () => clearTimeout(timer);
  }, [fetchCatalog]);

  const handleToggleWishlist = (equipmentId: string, next: boolean) => {
    setWishlistedIds((prev) => {
      const set = new Set(prev);
      if (next) set.add(equipmentId);
      else set.delete(equipmentId);
      return Array.from(set);
    });
    if (savedOnly && !next) {
      setItems((prev) => prev.filter((i) => i.id !== equipmentId));
      setTotal((prev) => Math.max(0, prev - 1));
    }
  };

  const resetFilters = () => {
    setQ("");
    setCategory("all");
    setTier("ALL");
    setMaxPrice("");
    setSort("newest");
    setAvailableOnly(false);
    setSavedOnly(false);
  };

  const hasActiveFilters =
    Boolean(q.trim()) ||
    category !== "all" ||
    tier !== "ALL" ||
    Boolean(maxPrice.trim()) ||
    availableOnly ||
    savedOnly ||
    sort !== "newest";

  return (
    <section id="catalog" className="space-y-5 scroll-mt-20">
      {/* Header + Search + Filter Toggle */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
            Equipment Catalog
          </h2>
          <p className="text-xs text-slate-500 sm:text-sm">
            {total} {total === 1 ? "item" : "items"} available around UMY campus
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex-1 sm:w-72 sm:flex-initial">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Filter keyword or location..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/15"
            />
          </div>
          <button
            type="button"
            onClick={() => setShowFilters((s) => !s)}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-3 py-2 text-sm font-semibold transition ${
              showFilters || hasActiveFilters
                ? "border-teal-300 bg-teal-50 text-teal-800"
                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            <SlidersHorizontal className="h-4 w-4" />
            <span className="hidden sm:inline">Filters</span>
          </button>
        </div>
      </div>

      {/* Category Chips Row */}
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
        <button
          type="button"
          onClick={() => setCategory("all")}
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition ${
            category === "all"
              ? "border-teal-700 bg-teal-700 text-white shadow-xs"
              : "border-slate-200 bg-white text-slate-700 hover:border-teal-300 hover:bg-teal-50/40"
          }`}
        >
          <LayoutGrid className="h-3.5 w-3.5" />
          All
        </button>
        {categories.map((cat) => {
          const Icon = ICON_MAP[cat.icon] ?? Camera;
          const active = category === cat.slug;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.slug)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition ${
                active
                  ? "border-teal-700 bg-teal-700 text-white shadow-xs"
                  : "border-slate-200 bg-white text-slate-700 hover:border-teal-300 hover:bg-teal-50/40"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {cat.name}
              <span
                className={`rounded-full px-1.5 text-[10px] ${
                  active ? "bg-white/20 text-white" : "bg-slate-100 text-slate-500"
                }`}
              >
                {cat.equipmentCount}
              </span>
            </button>
          );
        })}
      </div>

      {/* Collapsible Filter Controls */}
      {showFilters && (
        <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:grid-cols-2 lg:grid-cols-5">
          <div className="space-y-1">
            <label className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
              Sort By
            </label>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-teal-600 focus:bg-white focus:outline-none"
            >
              <option value="newest">Newest Listed</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
              Protection Tier
            </label>
            <select
              value={tier}
              onChange={(e) => setTier(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-teal-600 focus:bg-white focus:outline-none"
            >
              <option value="ALL">All Tiers</option>
              <option value="TIER_1">Tier 1 (&lt; Rp500rb • Rp0 dep)</option>
              <option value="TIER_2">Tier 2 (Rp500rb–3jt • Rp50rb dep)</option>
              <option value="TIER_3">Tier 3 (&gt; Rp3jt • Rp200rb dep)</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
              Max Price / Day (Rp)
            </label>
            <input
              type="number"
              min={0}
              step={5000}
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              placeholder="e.g. 75000"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-teal-600 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex flex-col justify-end gap-2">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={availableOnly}
                onChange={(e) => setAvailableOnly(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-teal-700 focus:ring-teal-600"
              />
              Available only
            </label>
            {user && (
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={savedOnly}
                  onChange={(e) => setSavedOnly(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-rose-500 focus:ring-rose-500"
                />
                <Heart className="h-3.5 w-3.5 text-rose-500" />
                Saved wishlist only
              </label>
            )}
          </div>

          <div className="flex items-end">
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Filters
            </button>
          </div>
        </div>
      )}

      {/* Results Grid */}
      {loading && items.length === 0 ? (
        <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div
              key={idx}
              className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-white"
            />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="text-base font-bold text-slate-900">
            No matching equipment found
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Try clearing your search or adjusting the category/tier filters.
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800"
            >
              <RotateCcw className="h-4 w-4" />
              Reset Filters
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
            {items.map((item) => (
              <EquipmentCard
                key={item.id}
                item={item}
                wishlisted={wishlistedIds.includes(item.id)}
                onToggleWishlist={handleToggleWishlist}
              />
            ))}
          </div>

          {page < totalPages && (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                disabled={loading}
                onClick={() => fetchCatalog({ pageOverride: page + 1, append: true })}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 shadow-xs transition hover:bg-slate-50 disabled:opacity-60"
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                Load More Gear
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
