"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  ShieldCheck,
  Upload,
  CheckCircle2,
  Loader2,
  Sparkles,
  LogOut,
  FileImage,
  AlertCircle,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { UMY_FACULTIES, VERIFICATION_BADGE_MAP } from "@/lib/constants";
import {
  applyBorrowItWatermark,
  generateSampleKtmDataUrl,
} from "@/lib/watermark";

export default function ProfilePage() {
  const { user, setUser, logout } = useAuth();
  const ktmInputRef = useRef<HTMLInputElement>(null);
  const ktpInputRef = useRef<HTMLInputElement>(null);

  const [fullName, setFullName] = useState("");
  const [nim, setNim] = useState("");
  const [faculty, setFaculty] = useState(UMY_FACULTIES[0]);
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [emergencyContact, setEmergencyContact] = useState("");

  const [ktmPreview, setKtmPreview] = useState<string | null>(null);
  const [ktpPreview, setKtpPreview] = useState<string | null>(null);

  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMsg, setProfileMsg] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  const [verifyBusy, setVerifyBusy] = useState(false);
  const [instantBusy, setInstantBusy] = useState(false);
  const [verifyMsg, setVerifyMsg] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  useEffect(() => {
    if (!user) return;
    setFullName(user.fullName || "");
    setNim(user.nim || "");
    setFaculty(user.faculty || UMY_FACULTIES[0]);
    setWhatsappNumber(user.whatsappNumber || "");
    setEmergencyContact(user.emergencyContact || "");
    setKtmPreview(user.ktmPhotoUrl || null);
    setKtpPreview(user.ktpPhotoUrl || null);
  }, [user]);

  if (!user) {
    return (
      <div className="flex min-h-[260px] items-center justify-center text-sm text-slate-500">
        Loading profile...
      </div>
    );
  }

  const badge =
    VERIFICATION_BADGE_MAP[user.verificationStatus] ??
    VERIFICATION_BADGE_MAP.UNVERIFIED;

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSaving(true);
    setProfileMsg(null);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          nim,
          faculty,
          whatsappNumber,
          emergencyContact,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setProfileMsg({ type: "err", text: data.error || "Update failed." });
        return;
      }
      setUser(data.user);
      setProfileMsg({ type: "ok", text: "Profile saved successfully." });
    } catch {
      setProfileMsg({ type: "err", text: "Network error while saving." });
    } finally {
      setProfileSaving(false);
    }
  };

  const handleFileChange = async (
    file: File | undefined,
    target: "ktm" | "ktp"
  ) => {
    if (!file) return;
    setVerifyMsg(null);
    try {
      const watermarked = await applyBorrowItWatermark(file);
      if (target === "ktm") setKtmPreview(watermarked);
      else setKtpPreview(watermarked);
      setVerifyMsg({
        type: "ok",
        text: `${target.toUpperCase()} watermarked with "Khusus Verifikasi BorrowIT". Click Submit to save.`,
      });
    } catch (err) {
      setVerifyMsg({
        type: "err",
        text: err instanceof Error ? err.message : "Image processing failed.",
      });
    }
  };

  const handleUseSampleKtm = () => {
    setVerifyMsg(null);
    const sampleNim = nim.trim() || "20240140999";
    if (!nim.trim()) setNim(sampleNim);
    const sample = generateSampleKtmDataUrl(
      fullName || user.fullName,
      sampleNim,
      faculty
    );
    setKtmPreview(sample);
    setVerifyMsg({
      type: "ok",
      text: "Sample watermarked KTM generated. Click Submit KTM Verification.",
    });
  };

  const handleSubmitVerification = async () => {
    if (!ktmPreview) {
      setVerifyMsg({
        type: "err",
        text: "Please upload a KTM photo or click 'Use Sample KTM'.",
      });
      return;
    }
    if (!nim.trim()) {
      setVerifyMsg({ type: "err", text: "Please enter your NIM first." });
      return;
    }
    setVerifyBusy(true);
    setVerifyMsg(null);
    try {
      const res = await fetch("/api/profile/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nim: nim.trim(),
          faculty,
          ktmPhotoUrl: ktmPreview,
          ktpPhotoUrl: ktpPreview,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setVerifyMsg({ type: "err", text: data.error || "Submission failed." });
        return;
      }
      setUser(data.user);
      setVerifyMsg({
        type: "ok",
        text: "Verification submitted! Status is now Pending Review (or use Demo: Instant Verify below).",
      });
    } catch {
      setVerifyMsg({ type: "err", text: "Network error submitting KTM." });
    } finally {
      setVerifyBusy(false);
    }
  };

  const handleDemoInstantVerify = async () => {
    setInstantBusy(true);
    setVerifyMsg(null);
    try {
      const res = await fetch("/api/profile/demo-verify", { method: "POST" });
      const data = await res.json();
      if (!res.ok) {
        setVerifyMsg({
          type: "err",
          text: data.error || "Instant verify failed.",
        });
        return;
      }
      setUser(data.user);
      setVerifyMsg({
        type: "ok",
        text: "Demo Instant Verify complete — your account is now KTM Verified!",
      });
    } catch {
      setVerifyMsg({ type: "err", text: "Network error during demo verify." });
    } finally {
      setInstantBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <div className="flex flex-col gap-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-teal-700 text-xl font-bold text-white">
            {user.fullName.charAt(0).toUpperCase()}
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-bold text-slate-900">
                {user.fullName}
              </h1>
              <span
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badge.className}`}
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                {badge.label}
              </span>
              {user.role === "ADMIN" && (
                <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800">
                  ADMIN
                </span>
              )}
            </div>
            <p className="text-sm text-slate-500">{user.email}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={logout}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
        >
          <LogOut className="h-4 w-4" />
          Log out
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Account & Contact Details */}
        <form
          onSubmit={handleSaveProfile}
          className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-2"
        >
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Account &amp; Contact Details
            </h2>
            <p className="text-xs text-slate-500">
              Used for campus pickup coordination and Tier 3 safety records.
            </p>
          </div>

          {profileMsg && (
            <div
              className={`rounded-xl border px-3.5 py-2.5 text-xs font-medium ${
                profileMsg.type === "ok"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                  : "border-rose-200 bg-rose-50 text-rose-800"
              }`}
            >
              {profileMsg.text}
            </div>
          )}

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700">
              Full Name
            </label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-600/15"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700">
              NIM (Student ID Number)
            </label>
            <input
              type="text"
              value={nim}
              onChange={(e) => setNim(e.target.value)}
              placeholder="20240140XXX"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-mono focus:border-teal-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-600/15"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700">
              Faculty
            </label>
            <select
              value={faculty}
              onChange={(e) => setFaculty(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-600/15"
            >
              {UMY_FACULTIES.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700">
              WhatsApp Number
            </label>
            <input
              type="tel"
              value={whatsappNumber}
              onChange={(e) => setWhatsappNumber(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-600/15"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700">
              Emergency Contact (Required for Tier 3 &gt; Rp3jt)
            </label>
            <input
              type="text"
              value={emergencyContact}
              onChange={(e) => setEmergencyContact(e.target.value)}
              placeholder="Parent/Guardian Name & Phone"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-600/15"
            />
          </div>

          <button
            type="submit"
            disabled={profileSaving}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60"
          >
            {profileSaving && <Loader2 className="h-4 w-4 animate-spin" />}
            Save Profile
          </button>
        </form>

        {/* Photo-Based KTM / KTP Verification Card */}
        <div className="space-y-5 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-3">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Student Identity Verification (KTM Photo)
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                No official UMY database check required in demo mode. Just
                upload a KTM photo (auto-watermarked{" "}
                <strong>&ldquo;Khusus Verifikasi BorrowIT&rdquo;</strong>).
              </p>
            </div>
            <button
              type="button"
              onClick={handleUseSampleKtm}
              className="inline-flex items-center gap-1.5 rounded-xl border border-teal-200 bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-800 transition hover:bg-teal-100"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Use Sample KTM
            </button>
          </div>

          <div
            className={`rounded-2xl border px-4 py-3 text-xs ${badge.className}`}
          >
            <div className="flex items-start gap-2">
              {user.verificationStatus === "VERIFIED" ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              ) : (
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              )}
              <div>
                <p className="font-bold">{badge.label}</p>
                <p className="mt-0.5 opacity-90">
                  {user.verificationNote || badge.description}
                </p>
              </div>
            </div>
          </div>

          {verifyMsg && (
            <div
              className={`rounded-xl border px-3.5 py-2.5 text-xs font-medium ${
                verifyMsg.type === "ok"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                  : "border-rose-200 bg-rose-50 text-rose-800"
              }`}
            >
              {verifyMsg.text}
            </div>
          )}

          {/* KTM Upload Dropzone & Preview */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-700">
              KTM Photo (Required)
            </label>
            <input
              ref={ktmInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handleFileChange(e.target.files?.[0], "ktm")}
            />
            {ktmPreview ? (
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={ktmPreview}
                  alt="Watermarked KTM preview"
                  className="max-h-64 w-full object-contain"
                />
                <div className="flex items-center justify-between border-t border-slate-200 bg-white px-4 py-2.5 text-xs">
                  <span className="inline-flex items-center gap-1.5 font-medium text-emerald-700">
                    <FileImage className="h-4 w-4" />
                    Watermarked preview ready
                  </span>
                  <button
                    type="button"
                    onClick={() => ktmInputRef.current?.click()}
                    className="font-semibold text-teal-700 hover:underline"
                  >
                    Replace Photo
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => ktmInputRef.current?.click()}
                className="flex w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 px-6 py-10 text-center transition hover:border-teal-500 hover:bg-teal-50/40"
              >
                <Upload className="h-7 w-7 text-teal-700" />
                <span className="text-sm font-semibold text-slate-800">
                  Tap to upload KTM photo
                </span>
                <span className="text-xs text-slate-500">
                  JPG, PNG, or WebP • Watermarked automatically in your browser
                </span>
              </button>
            )}
          </div>

          {/* Optional KTP Upload */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-700">
              KTP Photo (Optional — for Tier 2 &amp; Tier 3 gear)
            </label>
            <input
              ref={ktpInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handleFileChange(e.target.files?.[0], "ktp")}
            />
            <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs">
              <span className="text-slate-600">
                {ktpPreview
                  ? "Watermarked KTP photo attached."
                  : "No KTP photo attached yet."}
              </span>
              <button
                type="button"
                onClick={() => ktpInputRef.current?.click()}
                className="font-semibold text-teal-700 hover:underline"
              >
                {ktpPreview ? "Change KTP" : "Upload KTP"}
              </button>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col gap-2.5 pt-1 sm:flex-row">
            <button
              type="button"
              disabled={verifyBusy || instantBusy}
              onClick={handleSubmitVerification}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-teal-700 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800 disabled:opacity-60"
            >
              {verifyBusy && <Loader2 className="h-4 w-4 animate-spin" />}
              Submit KTM Verification
            </button>

            {user.verificationStatus === "PENDING" && user.ktmPhotoUrl && (
              <button
                type="button"
                disabled={instantBusy || verifyBusy}
                onClick={handleDemoInstantVerify}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-900 transition hover:bg-amber-100 disabled:opacity-60"
              >
                {instantBusy ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="h-4 w-4" />
                )}
                Demo: Instant Verify
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
