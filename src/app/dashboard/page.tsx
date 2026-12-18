"use client";

import { useAuth } from "@/context/auth-context";

const roleLabels = {
  user: "Patient",
  operator: "Doctor",
  admin: "Administrator",
} as const;

export default function DashboardPage() {
  const { user } = useAuth();

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm sm:p-10">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-teal-800">
        CareSync account
      </p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950">
        Welcome, {user?.name}
      </h1>
      <p className="mt-3 max-w-xl text-sm leading-6 text-slate-600">
        You are signed in. Your session is managed by the CareSync server and
        will be restored automatically when you return.
      </p>
      <dl className="mt-8 grid gap-5 border-t border-slate-100 pt-6 sm:grid-cols-2">
        <div>
          <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Email
          </dt>
          <dd className="mt-1 break-all text-sm font-medium text-slate-900">
            {user?.email}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Account role
          </dt>
          <dd className="mt-1 text-sm font-medium text-slate-900">
            {user ? roleLabels[user.role] : ""}
          </dd>
        </div>
      </dl>
    </section>
  );
}
