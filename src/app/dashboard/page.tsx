"use client";

import Link from "next/link";

import { useAuth } from "@/context/auth-context";

const roleLabels = {
  user: "Patient",
  operator: "Doctor",
  admin: "Administrator",
} as const;

export default function DashboardPage() {
  const { user } = useAuth();
  const dashboardPath = user
    ? {
        user: "/dashboard/patient",
        operator: "/dashboard/operator",
        admin: "/dashboard/admin",
      }[user.role]
    : "/login";

  return (
    <section className="mx-auto w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-7 shadow-sm sm:p-10">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-teal-800">CareSync workspace</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950">Welcome, {user?.name}</h1>
      <p className="mt-3 max-w-lg text-sm leading-6 text-slate-600">Your secure session is restored from the CareSync server. Continue to your role-specific dashboard.</p>
      <dl className="mt-8 grid gap-5 border-t border-slate-100 pt-6 sm:grid-cols-2">
        <div><dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">Email</dt><dd className="mt-1 break-all text-sm font-medium text-slate-900">{user?.email}</dd></div>
        <div><dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">Account role</dt><dd className="mt-1 text-sm font-medium text-slate-900">{user ? roleLabels[user.role] : ""}</dd></div>
      </dl>
      <Link className="mt-8 inline-flex rounded-xl bg-gradient-to-r from-[#1e1b4b] via-[#1e3a8a] to-[#1e1b4b] text-amber-100 ring-1 ring-amber-400/30 px-5 py-3 text-sm font-semibold text-white hover:bg-gradient-to-r from-[#1e1b4b] via-[#1e3a8a] to-[#1e1b4b] text-amber-100 ring-1 ring-amber-400/30" href={dashboardPath}>Open my dashboard</Link>
    </section>
  );
}
