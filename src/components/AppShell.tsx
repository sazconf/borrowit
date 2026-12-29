"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Home,
  Package,
  Plus,
  Search,
  ShieldCheck,
  User,
  ClipboardList,
  LogOut,
  X,
  Info,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";

function BorrowItLogo() {
  return (
    <span className="inline-flex items-center gap-2 font-bold tracking-tight text-slate-900">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-700 text-white shadow-sm">
        <svg viewBox="0 0 32 32" className="h-5 w-5" fill="none">
          <path
            d="M9 8h8a6 6 0 0 1 4.6 9.9A6.3 6.3 0 0 1 18 26H9V8Z"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <path
            d="M12.5 16.5h6"
            stroke="#5EEAD4"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <circle cx="24" cy="9" r="2.8" fill="#F59E0B" />
        </svg>
      </span>
      <span className="text-lg">
        Borrow<span className="text-teal-700">IT</span>
      </span>
    </span>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [bannerOpen, setBannerOpen] = useState(true);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    router.push(trimmed ? `/?q=${encodeURIComponent(trimmed)}` : "/");
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      {/* Subtle Reviewer Demo Banner */}
      {bannerOpen && (
        <div className="bg-slate-900 px-4 py-1.5 text-xs text-slate-200">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
            <p className="flex items-center gap-1.5 truncate">
              <Info className="h-3.5 w-3.5 shrink-0 text-amber-400" />
              <span>
                <strong className="text-white">Demo Mode:</strong> Photo-based
                KTM verification &amp; simulated QRIS payments are enabled for
                reviewers.
              </span>
            </p>
            <button
              type="button"
              onClick={() => setBannerOpen(false)}
              className="shrink-0 rounded p-0.5 text-slate-400 hover:bg-slate-800 hover:text-white"
              aria-label="Dismiss demo notice"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Desktop Top Navigation Bar */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link href="/" className="shrink-0">
            <BorrowItLogo />
          </Link>

          {/* Desktop Search */}
          <form
            onSubmit={handleSearch}
            className="hidden max-w-md flex-1 md:flex"
          >
            <div className="relative w-full">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search camera, tripod, projector, mic..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-600/15"
              />
            </div>
          </form>

          {/* Desktop Links */}
          <nav className="hidden items-center gap-1 md:flex">
            <Link
              href="/"
              className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
                isActive("/")
                  ? "bg-teal-50 text-teal-800"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              Catalog
            </Link>
            <Link
              href="/orders"
              className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
                isActive("/orders")
                  ? "bg-teal-50 text-teal-800"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              Orders
            </Link>
            <Link
              href="/my-items"
              className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
                isActive("/my-items")
                  ? "bg-teal-50 text-teal-800"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              My Items
            </Link>
            {user?.role === "ADMIN" && (
              <Link
                href="/admin"
                className={`inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium transition ${
                  isActive("/admin")
                    ? "bg-amber-50 text-amber-800"
                    : "text-amber-700 hover:bg-amber-50"
                }`}
              >
                <ShieldCheck className="h-4 w-4" />
                Admin
              </Link>
            )}
          </nav>

          {/* Desktop Auth Actions */}
          <div className="hidden items-center gap-2 md:flex">
            <Link
              href="/my-items"
              className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800"
            >
              <Plus className="h-4 w-4" />
              List Item
            </Link>
            {user ? (
              <div className="flex items-center gap-2 pl-1">
                <Link
                  href="/profile"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-teal-100 text-xs font-bold text-teal-800">
                    {user.fullName.charAt(0).toUpperCase()}
                  </span>
                  <span className="max-w-[110px] truncate">
                    {user.fullName.split(" ")[0]}
                  </span>
                  {user.verificationStatus === "VERIFIED" && (
                    <ShieldCheck className="h-4 w-4 text-emerald-600" />
                  )}
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
                  title="Log out"
                  aria-label="Log out"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2 pl-1">
                <Link
                  href="/login"
                  className="rounded-xl px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
                >
                  Log in
                </Link>
                <Link
                  href="/register"
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-900 transition hover:bg-slate-50"
                >
                  Sign up
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Right Quick Action */}
          <div className="flex items-center gap-2 md:hidden">
            {user ? (
              <Link
                href="/profile"
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700"
              >
                {user.verificationStatus === "VERIFIED" ? (
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                ) : (
                  <User className="h-3.5 w-3.5 text-slate-500" />
                )}
                <span className="max-w-[78px] truncate">
                  {user.fullName.split(" ")[0]}
                </span>
              </Link>
            ) : (
              <Link
                href="/login"
                className="rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-semibold text-white"
              >
                Log in
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 pb-24 sm:px-6 md:pb-10 lg:px-8">
        {children}
      </main>

      {/* Footer (desktop & scrollable mobile bottom) */}
      <footer className="mb-16 border-t border-slate-200 bg-white md:mb-0">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div className="space-y-1">
            <p className="font-semibold text-slate-700">
              BorrowIT — Marketplace Penyewaan Peralatan Mahasiswa
            </p>
            <p>
              Independent student project for the UMY campus community. Not an
              official service or affiliation of UMY.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/terms" className="hover:text-teal-700 hover:underline">
              Terms &amp; Conditions
            </Link>
            <Link
              href="/privacy"
              className="hover:text-teal-700 hover:underline"
            >
              Privacy Policy (UU PDP)
            </Link>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-medium text-slate-600">
              v1.0.0-mvp
            </span>
          </div>
        </div>
      </footer>

      {/* Mobile Fixed Bottom Tab Bar (matches Lampiran F Wireframe) */}
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur md:hidden pb-safe">
        <div className="grid h-16 grid-cols-5 items-center px-1">
          <Link
            href="/"
            className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${
              isActive("/") ? "text-teal-700" : "text-slate-500"
            }`}
          >
            <Home className="h-5 w-5" />
            <span>Home</span>
          </Link>
          <Link
            href="/orders"
            className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${
              isActive("/orders") ? "text-teal-700" : "text-slate-500"
            }`}
          >
            <ClipboardList className="h-5 w-5" />
            <span>Orders</span>
          </Link>
          <div className="flex items-center justify-center">
            <Link
              href="/my-items"
              aria-label="List equipment"
              className="flex h-11 w-11 items-center justify-center rounded-full bg-teal-700 text-white shadow-md transition active:scale-95"
            >
              <Plus className="h-5 w-5" />
            </Link>
          </div>
          <Link
            href="/my-items"
            className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${
              isActive("/my-items") ? "text-teal-700" : "text-slate-500"
            }`}
          >
            <Package className="h-5 w-5" />
            <span>My Items</span>
          </Link>
          <Link
            href={user ? "/profile" : "/login"}
            className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${
              isActive("/profile") || isActive("/login")
                ? "text-teal-700"
                : "text-slate-500"
            }`}
          >
            <User className="h-5 w-5" />
            <span>{user ? "Profile" : "Login"}</span>
          </Link>
        </div>
      </nav>
    </div>
  );
}
