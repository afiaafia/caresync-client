"use client";

import { useEffect, useState } from "react";

import { AsyncStateBoundary } from "@/components/async-state-boundary";
import { apiGet, formatMoney, type OperatorAnalytics } from "@/lib/api";
import { getApiErrorMessage } from "@/lib/auth-api";

export function OperatorAnalyticsPanel() {
  const [analytics, setAnalytics] = useState<OperatorAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    apiGet<OperatorAnalytics>("/api/analytics/operator")
      .then((result) => { if (active) setAnalytics(result); })
      .catch((requestError: unknown) => { if (active) setError(getApiErrorMessage(requestError)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
      <p className="text-xs font-bold uppercase tracking-[0.15em] text-teal-800">Practice insights</p>
      <h2 className="mt-2 text-xl font-semibold text-slate-950">Your clinic analytics</h2>
      <div className="mt-5">
        {loading ? <AsyncStateBoundary state="loading" /> : error ? <AsyncStateBoundary state="error" message={error} /> : analytics ? (
          <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl bg-teal-50/80 p-4"><dt className="text-xs font-semibold uppercase tracking-wide text-teal-900">Paid revenue</dt><dd className="mt-2 text-2xl font-semibold text-slate-950">{formatMoney(analytics.totalRevenue)} BDT</dd></div>
            <div className="rounded-xl bg-sky-50/80 p-4"><dt className="text-xs font-semibold uppercase tracking-wide text-sky-900">Appointments this month</dt><dd className="mt-2 text-2xl font-semibold text-slate-950">{analytics.monthlyAppointmentVolume}</dd></div>
            <div className="rounded-xl bg-indigo-50/80 p-4"><dt className="text-xs font-semibold uppercase tracking-wide text-indigo-900">All appointments</dt><dd className="mt-2 text-2xl font-semibold text-slate-950">{analytics.totalAppointments}</dd></div>
            <div className="rounded-xl bg-amber-50/80 p-4"><dt className="text-xs font-semibold uppercase tracking-wide text-amber-900">Patient rating</dt><dd className="mt-2 text-2xl font-semibold text-slate-950">{analytics.ratedAppointments ? `${analytics.averagePatientRating.toFixed(1)} / 5` : "Not rated yet"}</dd><p className="mt-1 text-xs text-slate-600">{analytics.ratedAppointments} patient ratings</p></div>
          </dl>
        ) : <AsyncStateBoundary state="empty" message="No appointment analytics are available yet." />}
      </div>
    </section>
  );
}
