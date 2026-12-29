"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, Lock, Mail, Sparkles, ArrowRight } from "lucide-react";
import { DEMO_ACCOUNTS } from "@/lib/constants";
import { useAuth } from "@/components/AuthProvider";

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setUser } = useAuth();
  const nextPath = searchParams.get("next") || "/profile";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [demoLoading, setDemoLoading] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Login failed.");
        return;
      }
      setUser(data.user);
      router.push(nextPath);
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async (
    demoRole: "RENTER" | "OWNER" | "ADMIN" | "UNVERIFIED"
  ) => {
    setError("");
    setDemoLoading(demoRole);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ demoRole }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Demo login failed.");
        return;
      }
      setUser(data.user);
      if (demoRole === "ADMIN") {
        router.push("/admin");
      } else if (demoRole === "OWNER") {
        router.push("/my-items");
      } else if (demoRole === "UNVERIFIED") {
        router.push("/profile");
      } else {
        router.push(nextPath);
      }
      router.refresh();
    } catch {
      setError("Could not reach demo login endpoint.");
    } finally {
      setDemoLoading(null);
    }
  };

  return (
    <div className="mx-auto grid max-w-4xl gap-6 md:grid-cols-5">
      {/* Main Login Card */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8 md:col-span-3">
        <div className="mb-6 space-y-1">
          <h1 className="text-2xl font-bold text-slate-900">Welcome back</h1>
          <p className="text-sm text-slate-500">
            Log in to rent campus equipment or manage your listings.
          </p>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="email"
              className="block text-sm font-medium text-slate-700"
            >
              Email
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@student.umy.ac.id"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-900 focus:border-teal-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-600/15"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="password"
              className="block text-sm font-medium text-slate-700"
            >
              Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-900 focus:border-teal-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-600/15"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting || demoLoading !== null}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800 disabled:opacity-60"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            Log In
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Don&apos;t have an account?{" "}
          <Link
            href="/register"
            className="font-semibold text-teal-700 hover:underline"
          >
            Create an account
          </Link>
        </p>
      </div>

      {/* 1-Click Demo Accounts Panel */}
      <div className="rounded-3xl border border-teal-200 bg-teal-50/50 p-6 md:col-span-2">
        <div className="mb-4 flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-700 text-white">
            <Sparkles className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              1-Click Demo Login
            </h2>
            <p className="text-xs text-slate-600">
              Password for all: <code>password123</code>
            </p>
          </div>
        </div>

        <div className="space-y-2.5">
          {DEMO_ACCOUNTS.map((acct) => (
            <button
              key={acct.demoRole}
              type="button"
              disabled={demoLoading !== null || submitting}
              onClick={() => handleDemoLogin(acct.demoRole)}
              className="flex w-full items-center justify-between rounded-2xl border border-slate-200 bg-white p-3.5 text-left shadow-xs transition hover:border-teal-400 hover:bg-teal-50/40 disabled:opacity-60"
            >
              <div className="min-w-0 pr-2">
                <span
                  className={`inline-block rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${acct.accent}`}
                >
                  {acct.label}
                </span>
                <p className="mt-1 truncate text-sm font-semibold text-slate-900">
                  {acct.name}
                </p>
                <p className="truncate text-xs text-slate-500">{acct.detail}</p>
              </div>
              {demoLoading === acct.demoRole ? (
                <Loader2 className="h-4 w-4 shrink-0 animate-spin text-teal-700" />
              ) : (
                <ArrowRight className="h-4 w-4 shrink-0 text-slate-400" />
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[300px] items-center justify-center text-sm text-slate-500">
          Loading login...
        </div>
      }
    >
      <LoginFormContent />
    </Suspense>
  );
}
