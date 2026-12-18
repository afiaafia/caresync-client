"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";

import { useAuth } from "@/context/auth-context";
import { getApiErrorMessage } from "@/lib/auth-api";

const roleLabels = {
  user: "Patient",
  operator: "Doctor",
  admin: "Administrator",
} as const;

export function DashboardShell({ children }: { children: ReactNode }) {
  const { user, signOut } = useAuth();
  const router = useRouter();
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState<string | null>(null);

  const handleSignOut = async () => {
    setIsSigningOut(true);
    setSignOutError(null);

    try {
      await signOut();
      router.replace("/login");
    } catch (error) {
      setSignOutError(getApiErrorMessage(error));
    } finally {
      setIsSigningOut(false);
    }
  };

  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <Link
            className="flex items-center gap-2 text-base font-bold tracking-wide text-teal-900"
            href="/"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-700 text-sm text-white">
              C
            </span>
            CareSync
          </Link>
          <div className="flex items-center gap-4">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold text-slate-900">
                {user?.name}
              </p>
              <p className="text-xs text-slate-500">
                {user ? roleLabels[user.role] : ""}
              </p>
            </div>
            <button
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-wait disabled:opacity-60"
              disabled={isSigningOut}
              onClick={() => void handleSignOut()}
              type="button"
            >
              {isSigningOut ? "Signing out…" : "Sign out"}
            </button>
          </div>
        </div>
        {signOutError && (
          <div
            className="mx-auto max-w-6xl px-5 pb-4 text-sm text-rose-700 sm:px-8"
            role="alert"
          >
            Could not sign out: {signOutError}
          </div>
        )}
      </header>
      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-8 sm:px-8 lg:grid-cols-[220px_1fr] lg:py-12">
        <nav aria-label="Dashboard" className="flex gap-2 lg:flex-col">
          <Link
            className="rounded-xl px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-white hover:text-teal-800"
            href="/dashboard"
          >
            Overview
          </Link>
          {user?.role === "user" && (
            <Link
              className="rounded-xl px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-white hover:text-teal-800"
              href="/dashboard/patient"
            >
              Patient area
            </Link>
          )}
          {user?.role === "operator" && (
            <Link
              className="rounded-xl px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-white hover:text-teal-800"
              href="/dashboard/operator"
            >
              Doctor area
            </Link>
          )}
          {user?.role === "admin" && (
            <Link
              className="rounded-xl px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-white hover:text-teal-800"
              href="/dashboard/admin"
            >
              Admin area
            </Link>
          )}
        </nav>
        <main className="min-w-0">{children}</main>
      </div>
    </div>
  );
}
