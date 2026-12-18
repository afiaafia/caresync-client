"use client";

import Link from "next/link";

import { useAuth } from "@/context/auth-context";

const roleLabels = {
  user: "Patient",
  operator: "Doctor",
  admin: "Administrator",
} as const;

export function HomePage() {
  const { user, status, error, refreshSession } = useAuth();

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col px-5 py-6 sm:px-8">
      <header className="flex items-center justify-between">
        <Link
          className="flex items-center gap-2 text-base font-bold tracking-wide text-teal-900"
          href="/"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-700 text-sm text-white">
            C
          </span>
          CareSync
        </Link>
        <nav className="flex items-center gap-2">
          {status === "authenticated" ? (
            <Link
              className="rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800"
              href="/dashboard"
            >
              Open dashboard
            </Link>
          ) : (
            <>
              <Link
                className="rounded-lg px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-white"
                href="/login"
              >
                Sign in
              </Link>
              <Link
                className="rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800"
                href="/register"
              >
                Register
              </Link>
            </>
          )}
        </nav>
      </header>

      <section className="grid flex-1 items-center gap-12 py-16 lg:grid-cols-[1.15fr_0.85fr] lg:py-24">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-teal-800">
            Your care, connected
          </p>
          <h1 className="mt-5 max-w-2xl text-4xl font-semibold leading-tight tracking-tight text-slate-950 sm:text-5xl">
            Care coordination starts with a more connected experience.
          </h1>
          <p className="mt-6 max-w-xl text-base leading-7 text-slate-600">
            Sign in to your account or create one to get started with CareSync.
          </p>

          {status === "authenticated" && user && (
            <div className="mt-8 rounded-2xl border border-teal-100 bg-white p-5 shadow-sm">
              <p className="text-sm font-semibold text-slate-900">
                Welcome back, {user.name}.
              </p>
              <p className="mt-1 text-sm text-slate-600">
                Signed in as {roleLabels[user.role]}.
              </p>
              <Link
                className="mt-4 inline-flex text-sm font-semibold text-teal-800 underline-offset-4 hover:underline"
                href="/dashboard"
              >
                Continue to your dashboard
              </Link>
            </div>
          )}

          {status === "loading" && (
            <p className="mt-8 text-sm text-slate-500" role="status">
              Checking your session…
            </p>
          )}
          {status === "error" && (
            <div className="mt-8 rounded-2xl border border-amber-200 bg-white p-5">
              <p className="text-sm text-slate-700">
                We couldn’t restore your session: {error}
              </p>
              <button
                className="mt-3 text-sm font-semibold text-teal-800 underline-offset-4 hover:underline"
                onClick={() => void refreshSession().catch(() => undefined)}
                type="button"
              >
                Try again
              </button>
            </div>
          )}
        </div>

        <aside className="rounded-[2rem] border border-teal-100 bg-white p-7 shadow-xl shadow-teal-950/5 sm:p-9">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-50 text-lg font-bold text-teal-800">
            +
          </div>
          <h2 className="mt-6 text-xl font-semibold text-slate-950">
            A secure place to begin
          </h2>
          <p className="mt-3 text-sm leading-6 text-slate-600">
            Your account is protected by secure, server-managed sessions. Role
            access is assigned and enforced by the CareSync server.
          </p>
        </aside>
      </section>
      <footer className="border-t border-slate-200 py-5 text-xs text-slate-500">
        CareSync account access
      </footer>
    </main>
  );
}
