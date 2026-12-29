"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Loader2,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";
import {
  calculateProtectionTier,
  EQUIPMENT_CONDITIONS,
  CONDITION_LABEL_MAP,
  formatIDR,
  UMY_PICKUP_PRESETS,
} from "@/lib/constants";
import {
  compressEquipmentImage,
  SAMPLE_GEAR_PHOTOS,
} from "@/lib/image-upload";

interface CategoryOption {
  id: string;
  name: string;
  slug: string;
}

interface InitialEquipmentData {
  id: string;
  name: string;
  categoryId: string;
  description: string;
  condition: string;
  serialNumber: string | null;
  dailyPrice: number;
  estimatedValue: number;
  pickupLocation: string;
  availabilityStatus: string;
  photos: { url: string }[];
}

export function EquipmentForm({
  mode,
  categories,
  initialData,
}: {
  mode: "create" | "edit";
  categories: CategoryOption[];
  initialData?: InitialEquipmentData;
}) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState(initialData?.name ?? "");
  const [categoryId, setCategoryId] = useState(
    initialData?.categoryId ?? categories[0]?.id ?? ""
  );
  const [condition, setCondition] = useState(
    initialData?.condition ?? "GOOD"
  );
  const [serialNumber, setSerialNumber] = useState(
    initialData?.serialNumber ?? ""
  );
  const [dailyPrice, setDailyPrice] = useState(
    initialData?.dailyPrice ? String(initialData.dailyPrice) : "50000"
  );
  const [estimatedValue, setEstimatedValue] = useState(
    initialData?.estimatedValue ? String(initialData.estimatedValue) : "1000000"
  );
  const [pickupLocation, setPickupLocation] = useState(
    initialData?.pickupLocation ?? UMY_PICKUP_PRESETS[0]
  );
  const [availabilityStatus, setAvailabilityStatus] = useState(
    initialData?.availabilityStatus ?? "AVAILABLE"
  );
  const [description, setDescription] = useState(
    initialData?.description ?? ""
  );
  const [photos, setPhotos] = useState<string[]>(
    initialData?.photos.map((p) => p.url) ?? []
  );
  const [showSamplePicker, setShowSamplePicker] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const parsedValue = Math.max(0, parseInt(estimatedValue || "0", 10) || 0);
  const tierPreview = calculateProtectionTier(parsedValue);

  const handleUploadFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setError("");
    const remaining = 4 - photos.length;
    if (remaining <= 0) {
      setError("You can attach up to 4 photos per listing.");
      return;
    }
    try {
      const next: string[] = [];
      for (const file of Array.from(files).slice(0, remaining)) {
        const compressed = await compressEquipmentImage(file);
        next.push(compressed);
      }
      setPhotos((prev) => [...prev, ...next]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Photo upload failed.");
    }
  };

  const addSamplePhoto = (url: string) => {
    if (photos.length >= 4) {
      setError("Maximum 4 photos per listing.");
      return;
    }
    setPhotos((prev) => [...prev, url]);
    setShowSamplePicker(false);
    setError("");
  };

  const removePhoto = (index: number) => {
    setPhotos((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (photos.length === 0) {
      setError("Please upload at least 1 photo or pick a Sample Photo.");
      return;
    }
    setSubmitting(true);
    try {
      const endpoint =
        mode === "create"
          ? "/api/equipment"
          : `/api/equipment/${initialData?.id}`;
      const method = mode === "create" ? "POST" : "PATCH";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          categoryId,
          condition,
          serialNumber,
          dailyPrice: Number(dailyPrice),
          estimatedValue: Number(estimatedValue),
          pickupLocation,
          description,
          photos,
          ...(mode === "edit" ? { availabilityStatus } : {}),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not save listing.");
        return;
      }

      router.push("/my-items");
      router.refresh();
    } catch {
      setError("Network error while saving equipment.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="flex items-center justify-between">
        <Link
          href="/my-items"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-teal-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to My Items
        </Link>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8"
      >
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {mode === "create" ? "Add Equipment" : "Edit Equipment"}
          </h1>
          <p className="text-sm text-slate-500">
            Protection tier and refundable deposit calculate automatically from
            estimated item value.
          </p>
        </div>

        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            {error}
          </div>
        )}

        {/* Photos Section */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="text-sm font-bold text-slate-800">
              Photos ({photos.length}/4) *
            </label>
            <button
              type="button"
              onClick={() => setShowSamplePicker((s) => !s)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-teal-200 bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-800 hover:bg-teal-100"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Use Sample Photo
            </button>
          </div>

          {showSamplePicker && (
            <div className="grid grid-cols-3 gap-2 rounded-2xl border border-teal-200 bg-teal-50/40 p-3 sm:grid-cols-4">
              {SAMPLE_GEAR_PHOTOS.map((sample) => (
                <button
                  key={sample.url}
                  type="button"
                  onClick={() => addSamplePhoto(sample.url)}
                  className="overflow-hidden rounded-xl border border-slate-200 bg-white text-left transition hover:border-teal-500"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={sample.url}
                    alt={sample.label}
                    className="aspect-[4/3] w-full object-cover"
                  />
                  <p className="truncate px-2 py-1 text-[10px] font-semibold text-slate-700">
                    {sample.label}
                  </p>
                </button>
              ))}
            </div>
          )}

          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => handleUploadFiles(e.target.files)}
          />

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {photos.map((url, idx) => (
              <div
                key={`${idx}-${url.slice(0, 24)}`}
                className="group relative aspect-[4/3] overflow-hidden rounded-2xl border border-slate-200 bg-slate-100"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={url}
                  alt={`Listing preview ${idx + 1}`}
                  className="h-full w-full object-cover"
                />
                {idx === 0 && (
                  <span className="absolute bottom-1.5 left-1.5 rounded-full bg-slate-900/80 px-2 py-0.5 text-[9px] font-bold text-white">
                    Cover
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => removePhoto(idx)}
                  aria-label="Remove photo"
                  className="absolute right-1.5 top-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-rose-600 text-white shadow-sm hover:bg-rose-700"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
            {photos.length < 4 && (
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="flex aspect-[4/3] flex-col items-center justify-center gap-1 rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 text-xs font-semibold text-slate-600 transition hover:border-teal-500 hover:bg-teal-50/40"
              >
                <Upload className="h-5 w-5 text-teal-700" />
                Add Photo
              </button>
            )}
          </div>
        </div>

        {/* Core Fields */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5 sm:col-span-2">
            <label className="text-xs font-bold text-slate-700">
              Equipment Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Canon EOS M50 Mark II Kit"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-600/15"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700">
              Category *
            </label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:bg-white focus:outline-none"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700">
              Condition *
            </label>
            <select
              value={condition}
              onChange={(e) => setCondition(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:bg-white focus:outline-none"
            >
              {EQUIPMENT_CONDITIONS.map((cond) => (
                <option key={cond} value={cond}>
                  {CONDITION_LABEL_MAP[cond]}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700">
              Daily Price (Rp) *
            </label>
            <input
              type="number"
              required
              min={5000}
              step={1000}
              value={dailyPrice}
              onChange={(e) => setDailyPrice(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700">
              Estimated Item Value (Rp) *
            </label>
            <input
              type="number"
              required
              min={50000}
              step={50000}
              value={estimatedValue}
              onChange={(e) => setEstimatedValue(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        {/* Live Auto Tier Preview */}
        <div className="rounded-2xl border border-teal-200 bg-teal-50/50 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-900">
              <ShieldCheck className="h-4 w-4 text-teal-700" />
              Auto-Assigned: {tierPreview.label}
            </span>
            <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-extrabold text-teal-900">
              Deposit: {formatIDR(tierPreview.depositAmount)}
            </span>
          </div>
          <p className="mt-1.5 text-xs text-teal-900/80">
            {tierPreview.requirements}
          </p>
        </div>

        {/* Location & Serial */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5 sm:col-span-2">
            <label className="text-xs font-bold text-slate-700">
              Pickup Location (UMY Area) *
            </label>
            <input
              type="text"
              required
              value={pickupLocation}
              onChange={(e) => setPickupLocation(e.target.value)}
              placeholder="e.g. Area Kampus Terpadu UMY"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:bg-white focus:outline-none"
            />
            <div className="flex flex-wrap gap-1.5 pt-1">
              {UMY_PICKUP_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setPickupLocation(preset)}
                  className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-600 hover:border-teal-400 hover:text-teal-800"
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700">
              Serial / ID Code (Optional)
            </label>
            <input
              type="text"
              value={serialNumber}
              onChange={(e) => setSerialNumber(e.target.value)}
              placeholder="e.g. CN-M50-88412"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-mono focus:border-teal-600 focus:bg-white focus:outline-none"
            />
          </div>

          {mode === "edit" && (
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700">
                Availability Status
              </label>
              <select
                value={availabilityStatus}
                onChange={(e) => setAvailabilityStatus(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:bg-white focus:outline-none"
              >
                <option value="AVAILABLE">Available</option>
                <option value="UNAVAILABLE">Unavailable (Paused)</option>
                <option value="RENTED">Currently Rented</option>
              </select>
            </div>
          )}

          <div className="space-y-1.5 sm:col-span-2">
            <label className="text-xs font-bold text-slate-700">
              Description &amp; Included Accessories *
            </label>
            <textarea
              required
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="List what's included (batteries, charger, SD card, bag), condition notes, and usage rules..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-col-reverse gap-2.5 pt-2 sm:flex-row sm:justify-end">
          <Link
            href="/my-items"
            className="rounded-xl border border-slate-200 px-5 py-2.5 text-center text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-700 px-6 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-teal-800 disabled:opacity-60"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            {mode === "create" ? "Publish Equipment" : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}
