"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";

import { isAuthRole, type AuthRole } from "@/lib/auth-api";
import { useAuth } from "@/context/auth-context";

export function ProtectedRoute({
  children,
  allowedRoles,
}: {
  children: ReactNode;
  allowedRoles?: readonly AuthRole[];
}) {
  const { user, status, error, refreshSession } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    }
  }, [pathname, router, status]);

  if (status === "loading" || status === "unauthenticated") {
    return (
      <section className="flex min-h-[60vh] items-center justify-center px-6">
        <p className="text-sm font-medium text-slate-600" role="status">
          {status === "loading" ? "Checking your session…" : "Redirecting to sign in…"}
        </p>
      </section>
    );
  }

  if (status === "error") {
    return (
      <section className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center px-6 text-center">
        <div className="w-full rounded-2xl border border-rose-200 bg-white p-8 shadow-sm">
          <h1 className="text-xl font-semibold text-slate-900">
            We couldn’t check your session
          </h1>
          <p className="mt-3 text-sm leading-6 text-slate-600">{error}</p>
          <button
            className="mt-6 rounded-lg bg-teal-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:cursor-wait disabled:opacity-60"
            onClick={() => void refreshSession().catch(() => undefined)}
            type="button"
          >
            Try again
          </button>
        </div>
      </section>
    );
  }

  if (!user || !isAuthRole(user.role)) {
    return null;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <section className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center px-6 text-center">
        <div className="w-full rounded-2xl border border-amber-200 bg-white p-8 shadow-sm">
          <h1 className="text-xl font-semibold text-slate-900">
            This area is restricted
          </h1>
          <p className="mt-3 text-sm leading-6 text-slate-600">
            Your account role does not have access to this area.
          </p>
          <Link
            className="mt-6 inline-flex rounded-lg bg-teal-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-teal-800"
            href="/dashboard"
          >
            Return to dashboard
          </Link>
        </div>
      </section>
    );
  }

  return children;
}
