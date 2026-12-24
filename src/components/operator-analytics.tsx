"use client";

import { useEffect, useState } from "react";
import { CalendarDays, CircleCheck, Coins, Star } from "lucide-react";

import { AsyncStateBoundary } from "@/components/async-state-boundary";
import { useAuth } from "@/context/auth-context";
import { apiGet, type OperatorAnalytics } from "@/lib/api";
import { getApiErrorMessage } from "@/lib/auth-api";

const revenueFormat = (amount: number) =>
  `৳${amount.toLocaleString("en-US", { maximumFractionDigits: 0 })}`;

export function OperatorAnalyticsPanel() {
  const [analytics, setAnalytics] = useState<OperatorAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [donutHover, setDonutHover] = useState<string | null>(null);
  const [barHover, setBarHover] = useState<{ month: string; appointments: number; revenue: number } | null>(null);
  const { user } = useAuth();

  useEffect(() => {
    let active = true;
    apiGet<OperatorAnalytics>("/api/analytics/operator")
      .then((result) => { if (active) setAnalytics(result); })
      .catch((requestError: unknown) => { if (active) setError(getApiErrorMessage(requestError)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const completed = analytics?.completedAppointments ?? 0;
  const total = analytics?.totalAppointments ?? 0;
  const remaining = Math.max(total - completed, 0);
  const completion = total ? Math.round((completed / total) * 100) : 0;
  const circumference = 2 * Math.PI * 54;
  const completedLength = total ? circumference * (completed / total) : 0;
  const monthlyStats = analytics?.monthlyStats?.length
    ? analytics.monthlyStats
    : analytics
      ? [{ month: "Current", appointments: analytics.monthlyAppointmentVolume, revenue: analytics.totalRevenue }]
      : [];
  const maxAppointments = Math.max(...monthlyStats.map((item) => item.appointments), 1);

  return (
    <section className="rounded-[2rem] border border-amber-900/10 bg-white p-5 shadow-[0_18px_45px_rgba(30,27,75,0.07)] sm:p-7 dark:border-amber-400/15 dark:bg-[#0D1224]/90">
      <h2 className="text-xl font-bold text-[#1e1b4b] dark:text-white">Specialist Analytics &amp; Earnings</h2>
      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Real-time MongoDB aggregation stats for Dr. {user?.name}</p>

      <div className="mt-5">
        {loading ? <AsyncStateBoundary state="loading" /> : error ? <AsyncStateBoundary state="error" message={error} /> : analytics ? (
          <>
            <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <div className="rounded-2xl border border-emerald-100 bg-gradient-to-br from-emerald-50 to-white p-5 dark:border-emerald-400/20 dark:from-emerald-400/10 dark:to-transparent">
                <div className="flex items-center justify-between"><span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-100 text-emerald-700"><Coins className="h-5 w-5" /></span><span className="rounded-full bg-emerald-100 px-2.5 py-1 text-[10px] font-bold text-emerald-700">Verified</span></div>
                <dt className="mt-4 text-xs font-semibold text-slate-500">Total Revenue</dt><dd className="mt-1 text-2xl font-bold text-[#1e1b4b] dark:text-white">{revenueFormat(analytics.totalRevenue)}</dd>
              </div>
              <div className="rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50 to-white p-5 dark:border-blue-400/20 dark:from-blue-400/10 dark:to-transparent">
                <div className="flex items-center justify-between"><span className="grid h-10 w-10 place-items-center rounded-xl bg-blue-100 text-blue-700"><CalendarDays className="h-5 w-5" /></span><span className="rounded-full bg-blue-100 px-2.5 py-1 text-[10px] font-bold text-blue-700">Total</span></div>
                <dt className="mt-4 text-xs font-semibold text-slate-500">Total Appointments</dt><dd className="mt-1 text-2xl font-bold text-[#1e1b4b] dark:text-white">{total.toLocaleString("en-US")}</dd>
              </div>
              <div className="rounded-2xl border border-violet-100 bg-gradient-to-br from-violet-50 to-white p-5 dark:border-violet-400/20 dark:from-violet-400/10 dark:to-transparent">
                <div className="flex items-center justify-between"><span className="grid h-10 w-10 place-items-center rounded-xl bg-violet-100 text-violet-700"><CircleCheck className="h-5 w-5" /></span><span className="rounded-full bg-violet-100 px-2.5 py-1 text-[10px] font-bold text-violet-700">Done</span></div>
                <dt className="mt-4 text-xs font-semibold text-slate-500">Completed Consultations</dt><dd className="mt-1 text-2xl font-bold text-[#1e1b4b] dark:text-white">{completed.toLocaleString("en-US")}</dd>
              </div>
              <div className="rounded-2xl border border-amber-100 bg-gradient-to-br from-amber-50 to-white p-5 dark:border-amber-400/20 dark:from-amber-400/10 dark:to-transparent">
                <div className="flex items-center justify-between"><span className="grid h-10 w-10 place-items-center rounded-xl bg-amber-100 text-amber-700"><Star className="h-5 w-5" /></span><span className="rounded-full bg-amber-100 px-2.5 py-1 text-[10px] font-bold text-amber-700">{analytics.ratedAppointments} reviews</span></div>
                <dt className="mt-4 text-xs font-semibold text-slate-500">Average Patient Rating</dt><dd className="mt-1 text-2xl font-bold text-[#1e1b4b] dark:text-white">{analytics.averagePatientRating.toFixed(1)} ★</dd>
              </div>
            </dl>

            <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 p-5 dark:border-slate-800">
                <h3 className="font-bold text-[#1e1b4b] dark:text-white">Consultation Progress</h3>
                <div className="mt-3 flex min-h-64 items-center justify-center gap-8">
                  <div className="relative">
                    <svg viewBox="0 0 140 140" className="h-52 w-52 -rotate-90" onMouseLeave={() => setDonutHover(null)}>
                      <circle cx="70" cy="70" r="54" fill="none" stroke="#ede9fe" strokeWidth="16" />
                      <circle cx="70" cy="70" r="54" fill="none" stroke="#10b981" strokeWidth="16" strokeLinecap="round" strokeDasharray={`${completedLength} ${circumference - completedLength}`} onMouseEnter={() => setDonutHover(`Completed: ${completed}`)} />
                      {remaining > 0 && <circle cx="70" cy="70" r="54" fill="none" stroke="#4f46e5" strokeWidth="16" strokeDasharray={`${circumference - completedLength} ${completedLength}`} strokeDashoffset={-completedLength} onMouseEnter={() => setDonutHover(`Booked/upcoming: ${remaining}`)} />}
                    </svg>
                    <div className="absolute inset-0 grid place-items-center text-center"><div><p className="text-3xl font-bold text-[#1e1b4b] dark:text-white">{completion}%</p><p className="text-xs text-slate-500">completed</p></div></div>
                    {donutHover && <div className="absolute left-1/2 top-2 -translate-x-1/2 rounded-lg bg-[#1e1b4b] px-2 py-1 text-xs text-white shadow">{donutHover}</div>}
                  </div>
                  <div className="space-y-3 text-xs"><div className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />Completed <b>{completed}</b></div><div className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-indigo-600" />Booked/upcoming <b>{remaining}</b></div></div>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 p-5 dark:border-slate-800">
                <h3 className="font-bold text-[#1e1b4b] dark:text-white">Monthly Appointment Volume &amp; Revenue</h3>
                <div className="relative mt-5 h-64" onMouseLeave={() => setBarHover(null)}>
                  {barHover && <div className="absolute left-1/2 top-0 z-10 -translate-x-1/2 rounded-lg bg-[#1e1b4b] px-3 py-2 text-xs text-white shadow"><b>{barHover.month}</b><br />{barHover.appointments} appointments · {revenueFormat(barHover.revenue)}</div>}
                  <svg viewBox="0 0 600 240" className="h-full w-full overflow-visible" preserveAspectRatio="none">
                    {[0, 1, 2, 3].map((line) => <line key={line} x1="30" x2="590" y1={20 + line * 55} y2={20 + line * 55} stroke="#e2e8f0" strokeWidth="1" />)}
                    {monthlyStats.map((item, index) => {
                      const width = Math.min(42, 480 / monthlyStats.length);
                      const gap = 500 / monthlyStats.length;
                      const x = 50 + index * gap;
                      const height = item.appointments ? 180 * (item.appointments / maxAppointments) : 3;
                      const y = 205 - height;
                      return (
                        <g key={`${item.month}-${index}`} onMouseEnter={() => setBarHover(item)}>
                          <defs><linearGradient id={`bar-${index}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#10b981" /><stop offset="100%" stopColor="#1e1b4b" /></linearGradient></defs>
                          <rect x={x} y={y} width={width} height={height} rx="6" fill={`url(#bar-${index})`} />
                          <text x={x + width / 2} y="228" textAnchor="middle" fontSize="10" fill="#64748b">{item.month}</text>
                        </g>
                      );
                    })}
                  </svg>
                </div>
              </div>
            </div>
          </>
        ) : <AsyncStateBoundary state="empty" message="No appointment analytics are available yet." />}
      </div>
    </section>
  );
}
