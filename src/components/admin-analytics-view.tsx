"use client";

import { useEffect, useState } from "react";
import { AsyncStateBoundary } from "@/components/async-state-boundary";
import { apiGet, type AdminAnalytics, type ApiPage } from "@/lib/api";
import { getApiErrorMessage } from "@/lib/auth-api";

export function AdminAnalyticsView() {
  const [data, setData] = useState<AdminAnalytics | null>(null);
  const [appointments, setAppointments] = useState<{ status?: string }[]>([]);
  const [doctorsMeta, setDoctorsMeta] = useState({ total: 0, verified: 0, pending: 0 });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [animateIn, setAnimateIn] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([
      apiGet<AdminAnalytics>("/api/analytics/admin"),
      apiGet<ApiPage<{ status?: string }>>("/api/appointments?limit=100").catch(() => ({ data: [], pagination: { page: 1, limit: 100, total: 0, pages: 1 } })),
      apiGet<ApiPage<unknown>>("/api/doctors?limit=100").catch(() => ({ data: [], pagination: { page: 1, limit: 100, total: 0, pages: 1 } })),
      apiGet<unknown[]>("/api/doctors/registrations/pending").catch(() => []),
    ])
      .then(([analyticsRes, apptRes, docRes, pendingRes]) => {
        if (!active) return;
        setData(analyticsRes);
        setAppointments(apptRes.data ?? []);
        const verified = docRes.pagination?.total ?? docRes.data?.length ?? 0;
        const pending = Array.isArray(pendingRes) ? pendingRes.length : 0;
        setDoctorsMeta({ total: verified + pending, verified, pending });
        setTimeout(() => { if (active) setAnimateIn(true); }, 80);
      })
      .catch((err: unknown) => { if (active) setError(getApiErrorMessage(err)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  if (loading) return <section className="rounded-[2rem] border border-amber-900/10 bg-white p-6 dark:bg-[#0D1224]/90"><AsyncStateBoundary state="loading" /></section>;
  if (error) return <section className="rounded-[2rem] border border-amber-900/10 bg-white p-6 dark:bg-[#0D1224]/90"><AsyncStateBoundary state="error" message={error} /></section>;
  if (!data) return null;

  const paidTx = data.transactions.find((t) => t.status === "paid");
  const paidRevenue = paidTx?.amount ?? 0;
  const paidCount = paidTx?.count ?? 0;
  const totalUsers = data.usersByRole.reduce((sum, u) => sum + u.count, 0);
  const totalBookings = appointments.length || data.monthlyAppointmentVolume;

  const rawStatuses = [
    { label: "Booked", value: appointments.filter((a) => a.status === "booked").length, color: "#0d9488" },
    { label: "Completed", value: appointments.filter((a) => a.status === "completed").length, color: "#4f46e5" },
    { label: "In Progress", value: appointments.filter((a) => a.status === "in_progress").length, color: "#d97706" },
    { label: "Cancelled", value: appointments.filter((a) => a.status === "cancelled").length, color: "#94a3b8" },
  ].filter((x) => x.value > 0);
  const donutItems = rawStatuses.length ? rawStatuses : [{ label: "Booked", value: Math.max(totalBookings, 1), color: "#0d9488" }];
  const donutTotal = donutItems.reduce((s, x) => s + x.value, 0);
  const r = 56;
  const circ = 2 * Math.PI * r;
  let acc = 0;

  const payBars = (["unpaid", "failed", "paid", "cancelled"] as const).map((key) => {
    const f = data.transactions.find((t) => t.status === key);
    return { key, label: key.toUpperCase(), count: f?.count ?? 0, amount: f?.amount ?? 0 };
  });
  const barColors: Record<string, string> = { unpaid: "bg-rose-600", failed: "bg-amber-500", paid: "bg-teal-600", cancelled: "bg-slate-400" };
  const maxBar = Math.max(...payBars.map((b) => b.count), 1);
  const maxSpec = Math.max(...(data.topSpecialties ?? []).map((s) => s.appointmentCount), 1);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#1e1b4b] dark:text-amber-300">CareSync Admin Dashboard</h1>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Overview of platform clinical operations, bookings, and financial analytics</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-amber-900/10 bg-white p-5 shadow-sm dark:border-amber-400/15 dark:bg-[#0D1224]/90">
          <div className="flex items-center justify-between"><span className="flex size-9 items-center justify-center rounded-xl bg-emerald-100 text-sm font-bold text-emerald-700">$</span><span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">{paidCount} paid</span></div>
          <p className="mt-4 text-xs font-medium text-slate-500">Total Revenue</p>
          <p className="mt-1 text-2xl font-bold text-slate-950 dark:text-white">৳{paidRevenue.toLocaleString("en-US")}</p>
          <p className="mt-1 text-[11px] text-slate-400">Verified SSLCommerz earnings</p>
        </div>
        <div className="rounded-2xl border border-amber-900/10 bg-white p-5 shadow-sm dark:border-amber-400/15 dark:bg-[#0D1224]/90">
          <div className="flex items-center justify-between"><span className="flex size-9 items-center justify-center rounded-xl bg-blue-100 text-sm font-bold text-blue-700">📅</span><span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">Live</span></div>
          <p className="mt-4 text-xs font-medium text-slate-500">Total Bookings</p>
          <p className="mt-1 text-2xl font-bold text-slate-950 dark:text-white">{totalBookings}</p>
          <p className="mt-1 text-[11px] text-slate-400">Across active departments</p>
        </div>
        <div className="rounded-2xl border border-amber-900/10 bg-white p-5 shadow-sm dark:border-amber-400/15 dark:bg-[#0D1224]/90">
          <div className="flex items-center justify-between"><span className="flex size-9 items-center justify-center rounded-xl bg-purple-100 text-sm font-bold text-purple-700">👥</span><span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">Accounts</span></div>
          <p className="mt-4 text-xs font-medium text-slate-500">Active Users</p>
          <p className="mt-1 text-2xl font-bold text-slate-950 dark:text-white">{totalUsers}</p>
          <p className="mt-1 text-[11px] text-slate-400">Patients, Doctors &amp; Admins</p>
        </div>
        <div className="rounded-2xl border border-amber-900/10 bg-white p-5 shadow-sm dark:border-amber-400/15 dark:bg-[#0D1224]/90">
          <div className="flex items-center justify-between"><span className="flex size-9 items-center justify-center rounded-xl bg-amber-100 text-sm font-bold text-amber-700">🩺</span><span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">{doctorsMeta.pending} pending</span></div>
          <p className="mt-4 text-xs font-medium text-slate-500">Verified Specialists</p>
          <p className="mt-1 text-2xl font-bold text-slate-950 dark:text-white">{doctorsMeta.verified}</p>
          <p className="mt-1 text-[11px] text-slate-400">Out of {doctorsMeta.total} registered</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <section className="rounded-2xl border border-amber-900/10 bg-white p-5 shadow-sm dark:border-amber-400/15 dark:bg-[#0D1224]/90">
          <div className="flex items-center justify-between"><h2 className="text-sm font-bold text-slate-900 dark:text-white">Booking Status</h2><span className="text-xs text-slate-400">Live distribution</span></div>
          <div className="mt-5 flex flex-col items-center justify-center gap-6 sm:flex-row">
            <div className="relative flex size-44 items-center justify-center">
              <svg className="size-44 transition-transform duration-1000 ease-out" style={{ transform: animateIn ? "rotate(270deg)" : "rotate(-90deg)" }} viewBox="0 0 140 140">
                <circle cx="70" cy="70" fill="none" r={r} stroke="#e2e8f0" strokeWidth="18" />
                {donutItems.map((seg) => {
                  const dash = (seg.value / donutTotal) * circ;
                  const offset = -acc * circ;
                  acc += seg.value / donutTotal;
                  return <circle key={seg.label} cx="70" cy="70" fill="none" r={r} stroke={seg.color} strokeDasharray={`${animateIn ? dash : 0} ${circ}`} strokeDashoffset={offset} strokeWidth="18" style={{ transition: "stroke-dasharray 950ms cubic-bezier(0.22, 1, 0.36, 1)" }} />;
                })}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center"><span className="text-xl font-bold text-slate-900 dark:text-white">{totalBookings}</span><span className="text-[11px] text-slate-500">Bookings</span></div>
            </div>
            <div className="space-y-2">{donutItems.map((seg) => <div key={seg.label} className="flex items-center gap-2 text-xs"><span className="size-2.5 rounded-full" style={{ backgroundColor: seg.color }} /><span className="font-medium text-slate-600 dark:text-slate-300">{seg.label}:</span><span className="font-bold text-slate-900 dark:text-white">{seg.value}</span></div>)}</div>
          </div>
        </section>

        <section className="rounded-2xl border border-amber-900/10 bg-white p-5 shadow-sm dark:border-amber-400/15 dark:bg-[#0D1224]/90">
          <div className="flex items-center justify-between"><h2 className="text-sm font-bold text-slate-900 dark:text-white">Payment Status</h2><span className="text-xs font-semibold text-teal-700">৳{paidRevenue.toLocaleString("en-US")} settled</span></div>
          <div className="mt-5 flex h-44 items-end justify-around gap-4 border-b border-slate-200 px-4 pt-4 dark:border-slate-800">
            {payBars.map((bar, idx) => {
              const hPct = bar.count > 0 ? Math.max(Math.round((bar.count / maxBar) * 100), 18) : 4;
              return (
                <div key={bar.key} className="flex h-full flex-col items-center justify-end gap-1.5">
                  <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300">{bar.count}</span>
                  <div className={`w-12 rounded-t-lg ${barColors[bar.key]} origin-bottom transition-transform duration-700 ease-out`} style={{ height: `${hPct}%`, transform: animateIn ? "scaleY(1)" : "scaleY(0)", transitionDelay: `${idx * 120}ms` }} title={`${bar.label}: ${bar.count} (৳${bar.amount.toLocaleString("en-US")})`} />
                </div>
              );
            })}
          </div>
          <div className="mt-2.5 flex justify-around px-4 text-[10px] font-bold tracking-wider text-slate-500">{payBars.map((b) => <span key={b.key}>{b.label}</span>)}</div>
        </section>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <section className="rounded-2xl border border-amber-900/10 bg-white p-5 shadow-sm dark:border-amber-400/15 dark:bg-[#0D1224]/90">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">Monthly Revenue &amp; Bookings</h2>
          <div className="mt-5 space-y-2">
            <div className="flex justify-between text-xs"><span className="text-slate-500">Current Month Volume</span><span className="font-bold text-[#1e1b4b] dark:text-amber-300">৳{paidRevenue.toLocaleString("en-US")} · {data.monthlyAppointmentVolume} visits</span></div>
            <div className="h-3.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"><div className="h-full rounded-full bg-gradient-to-r from-[#1e1b4b] via-teal-600 to-amber-500 transition-all duration-1000 ease-out" style={{ width: animateIn ? "82%" : "0%" }} /></div>
          </div>
        </section>

        <section className="rounded-2xl border border-amber-900/10 bg-white p-5 shadow-sm dark:border-amber-400/15 dark:bg-[#0D1224]/90">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">Consultations by Specialty</h2>
          <div className="mt-4 space-y-3">
            {(data.topSpecialties ?? []).length ? (data.topSpecialties ?? []).map((item) => {
              const pct = Math.max(Math.round((item.appointmentCount / maxSpec) * 100), 15);
              return (
                <div key={item.specialty} className="space-y-1">
                  <div className="flex justify-between text-xs"><span className="font-medium text-slate-700 dark:text-slate-200">{item.specialty}</span><span className="font-bold text-teal-700">{item.appointmentCount}</span></div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"><div className="h-full rounded-full bg-teal-600 transition-all duration-700 ease-out" style={{ width: animateIn ? `${pct}%` : "0%" }} /></div>
                </div>
              );
            }) : <p className="text-xs text-slate-500">Specialty trends will appear as appointments are recorded.</p>}
          </div>
        </section>
      </div>
    </div>
  );
}
