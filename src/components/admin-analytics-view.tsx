"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, CalendarCheck2, DollarSign, Stethoscope, Users } from "lucide-react";
import { AsyncStateBoundary } from "@/components/async-state-boundary";
import { apiGet, type AdminAnalytics, type ApiPage } from "@/lib/api";
import { getApiErrorMessage } from "@/lib/auth-api";

function useCountUp(target: number, active: boolean, duration = 850) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!active) return;
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setVal(Math.round(target * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, active, duration]);
  return val;
}

export function AdminAnalyticsView() {
  const [data, setData] = useState<AdminAnalytics | null>(null);
  const [appointments, setAppointments] = useState<{ status?: string }[]>([]);
  const [doctorsMeta, setDoctorsMeta] = useState({ total: 0, verified: 0, pending: 0 });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [animateIn, setAnimateIn] = useState(false);
  const [hoveredDonut, setHoveredDonut] = useState<string | null>(null);
  const [hoveredBar, setHoveredBar] = useState<string | null>(null);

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

  const paidTx = data?.transactions.find((t) => t.status === "paid");
  const paidRevenue = paidTx?.amount ?? 0;
  const paidCount = paidTx?.count ?? 0;
  const totalUsers = (data?.usersByRole ?? []).reduce((sum, u) => sum + u.count, 0);
  const totalBookings = appointments.length || (data?.monthlyAppointmentVolume ?? 0);

  const animRevenue = useCountUp(paidRevenue, animateIn);
  const animBookings = useCountUp(totalBookings, animateIn);
  const animUsers = useCountUp(totalUsers, animateIn);
  const animDoctors = useCountUp(doctorsMeta.verified, animateIn);

  if (loading) return <section className="rounded-[2rem] border border-amber-900/10 bg-white p-6 dark:bg-[#0D1224]/90"><AsyncStateBoundary state="loading" /></section>;
  if (error) return <section className="rounded-[2rem] border border-amber-900/10 bg-white p-6 dark:bg-[#0D1224]/90"><AsyncStateBoundary state="error" message={error} /></section>;
  if (!data) return null;

  const rawStatuses = [
    { label: "Booked", value: appointments.filter((a) => a.status === "booked").length, color: "#0d9488" },
    { label: "Completed", value: appointments.filter((a) => a.status === "completed").length, color: "#4f46e5" },
    { label: "In Progress", value: appointments.filter((a) => a.status === "in_progress").length, color: "#d97706" },
    { label: "Cancelled", value: appointments.filter((a) => a.status === "cancelled").length, color: "#94a3b8" },
  ].filter((x) => x.value > 0);
  const donutItems = rawStatuses.length ? rawStatuses : [{ label: "Booked", value: Math.max(totalBookings, 1), color: "#0d9488" }];
  const donutTotal = donutItems.reduce((s, x) => s + x.value, 0);
  const activeSeg = donutItems.find((d) => d.label === hoveredDonut);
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
  const avgFee = paidCount > 0 ? Math.round(paidRevenue / paidCount) : 0;
  const settlementRate = totalBookings > 0 ? Math.min(Math.round((paidCount / totalBookings) * 100), 100) : 0;
  const jumpTo = (hash: string) => { window.location.hash = hash; };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#1e1b4b] dark:text-amber-300">CareSync Admin Dashboard</h1>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Real-time overview of clinical operations, bookings, and SSLCommerz settlements</p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50/80 px-3 py-1 text-[11px] font-semibold text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-950/40 dark:text-emerald-300">
          <span className="size-2 animate-pulse rounded-full bg-emerald-500" /> Live Platform Telemetry
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Total Revenue", val: `৳${animRevenue.toLocaleString("en-US")}`, sub: "Verified SSLCommerz earnings", badge: `${paidCount} paid`, badgeCls: "bg-emerald-50 text-emerald-700", iconBg: "bg-emerald-100 text-emerald-700", Icon: DollarSign, hash: "transactions" },
          { label: "Total Bookings", val: animBookings.toLocaleString("en-US"), sub: "Across active departments", badge: "View all", badgeCls: "bg-blue-50 text-blue-700", iconBg: "bg-blue-100 text-blue-700", Icon: CalendarCheck2, hash: "bookings" },
          { label: "Active Users", val: animUsers.toLocaleString("en-US"), sub: "Patients, Doctors & Admins", badge: "Directory", badgeCls: "bg-purple-50 text-purple-700", iconBg: "bg-purple-100 text-purple-700", Icon: Users, hash: "users" },
          { label: "Verified Specialists", val: animDoctors.toLocaleString("en-US"), sub: `Out of ${doctorsMeta.total} registered`, badge: `${doctorsMeta.pending} pending`, badgeCls: "bg-amber-50 text-amber-800", iconBg: "bg-amber-100 text-amber-700", Icon: Stethoscope, hash: "approvals" },
        ].map(({ label, val, sub, badge, badgeCls, iconBg, Icon, hash }, i) => (
          <button
            key={label}
            type="button"
            onClick={() => jumpTo(hash)}
            className="group rounded-2xl border border-amber-900/10 bg-white p-5 text-left shadow-sm transition-all duration-500 hover:-translate-y-1 hover:border-amber-400/50 hover:shadow-md dark:border-amber-400/15 dark:bg-[#0D1224]/90"
            style={{ opacity: animateIn ? 1 : 0, transform: animateIn ? "translateY(0)" : "translateY(10px)", transitionDelay: `${i * 80}ms` }}
          >
            <div className="flex items-center justify-between">
              <span className={`flex size-9 items-center justify-center rounded-xl ${iconBg}`}><Icon className="h-4 w-4" /></span>
              <span className={`inline-flex items-center gap-0.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${badgeCls}`}>{badge} <ArrowUpRight className="h-3 w-3 opacity-70 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" /></span>
            </div>
            <p className="mt-4 text-xs font-medium text-slate-500">{label}</p>
            <p className="mt-1 text-2xl font-bold text-slate-950 dark:text-white">{val}</p>
            <p className="mt-1 text-[11px] text-slate-400">{sub}</p>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <section className="rounded-2xl border border-amber-900/10 bg-white p-5 shadow-sm dark:border-amber-400/15 dark:bg-[#0D1224]/90">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">Booking Status</h2>
              <p className="text-[11px] text-slate-400">Hover any ring segment to inspect share &amp; count</p>
            </div>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">Live distribution</span>
          </div>
          <div className="mt-5 flex flex-col items-center justify-center gap-6 sm:flex-row">
            <div className="relative flex size-44 items-center justify-center">
              <svg className="size-44 transition-transform duration-1000 ease-out" style={{ transform: animateIn ? "rotate(270deg)" : "rotate(-90deg)" }} viewBox="0 0 140 140">
                <circle cx="70" cy="70" fill="none" r={r} stroke="#e2e8f0" strokeWidth="18" />
                {donutItems.map((seg) => {
                  const dash = (seg.value / donutTotal) * circ;
                  const offset = -acc * circ;
                  acc += seg.value / donutTotal;
                  const isHov = hoveredDonut === seg.label;
                  return <circle key={seg.label} cx="70" cy="70" fill="none" r={r} stroke={seg.color} strokeDasharray={`${animateIn ? dash : 0} ${circ}`} strokeDashoffset={offset} strokeWidth={isHov ? "22" : "18"} className="cursor-pointer transition-all duration-300" onMouseEnter={() => setHoveredDonut(seg.label)} onMouseLeave={() => setHoveredDonut(null)} style={{ transition: "stroke-dasharray 950ms cubic-bezier(0.22, 1, 0.36, 1), stroke-width 200ms" }} />;
                })}
              </svg>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-xl font-bold text-slate-900 dark:text-white">{activeSeg ? activeSeg.value : totalBookings}</span>
                <span className="text-[11px] font-medium text-slate-500">{activeSeg ? `${activeSeg.label} (${Math.round((activeSeg.value / donutTotal) * 100)}%)` : "Bookings"}</span>
              </div>
            </div>
            <div className="space-y-2">
              {donutItems.map((seg) => (
                <div key={seg.label} onMouseEnter={() => setHoveredDonut(seg.label)} onMouseLeave={() => setHoveredDonut(null)} className={`flex cursor-pointer items-center justify-between gap-4 rounded-lg px-2.5 py-1 text-xs transition ${hoveredDonut === seg.label ? "bg-slate-100 dark:bg-slate-800" : ""}`}>
                  <span className="flex items-center gap-2"><span className="size-2.5 rounded-full" style={{ backgroundColor: seg.color }} /><span className="font-medium text-slate-600 dark:text-slate-300">{seg.label}</span></span>
                  <span className="font-bold text-slate-900 dark:text-white">{seg.value} <span className="font-normal text-slate-400">({Math.round((seg.value / donutTotal) * 100)}%)</span></span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-amber-900/10 bg-white p-5 shadow-sm dark:border-amber-400/15 dark:bg-[#0D1224]/90">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">Payment Status</h2>
              <p className="text-[11px] text-slate-400">SSLCommerz transaction breakdown by state</p>
            </div>
            <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-[11px] font-semibold text-teal-700">৳{paidRevenue.toLocaleString("en-US")} settled</span>
          </div>
          <div className="mt-5 flex h-44 items-end justify-around gap-4 border-b border-slate-200 px-4 pt-6 dark:border-slate-800">
            {payBars.map((bar, idx) => {
              const hPct = bar.count > 0 ? Math.max(Math.round((bar.count / maxBar) * 100), 18) : 4;
              const isHov = hoveredBar === bar.key;
              return (
                <div key={bar.key} onMouseEnter={() => setHoveredBar(bar.key)} onMouseLeave={() => setHoveredBar(null)} className="relative flex h-full flex-col items-center justify-end gap-1.5">
                  {isHov && <div className="absolute -top-6 z-10 whitespace-nowrap rounded-md bg-[#1e1b4b] px-2 py-0.5 text-[10px] font-semibold text-amber-200 shadow">৳{bar.amount.toLocaleString("en-US")}</div>}
                  <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300">{bar.count}</span>
                  <div className={`w-12 cursor-pointer rounded-t-lg ${barColors[bar.key]} origin-bottom transition-all duration-700 ease-out ${isHov ? "brightness-110 scale-x-105" : ""}`} style={{ height: `${hPct}%`, transform: animateIn ? "scaleY(1)" : "scaleY(0)", transitionDelay: `${idx * 120}ms` }} />
                </div>
              );
            })}
          </div>
          <div className="mt-2.5 flex justify-around px-4 text-[10px] font-bold tracking-wider text-slate-500">{payBars.map((b) => <span key={b.key}>{b.label}</span>)}</div>
        </section>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <section className="rounded-2xl border border-amber-900/10 bg-white p-5 shadow-sm dark:border-amber-400/15 dark:bg-[#0D1224]/90">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">Monthly Revenue &amp; Bookings</h2>
              <p className="text-[11px] text-slate-400">Average fee per visit &amp; settlement conversion</p>
            </div>
            <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-800">{settlementRate}% settled</span>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-900/70">
              <p className="text-[11px] text-slate-500">Avg. Fee / Paid Visit</p>
              <p className="mt-1 text-lg font-bold text-[#1e1b4b] dark:text-amber-300">৳{avgFee.toLocaleString("en-US")}</p>
            </div>
            <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-900/70">
              <p className="text-[11px] text-slate-500">Monthly Volume</p>
              <p className="mt-1 text-lg font-bold text-teal-700 dark:text-teal-300">{data.monthlyAppointmentVolume} visits</p>
            </div>
          </div>
          <div className="mt-4 space-y-1.5">
            <div className="flex justify-between text-xs"><span className="text-slate-500">Revenue Target Progress</span><span className="font-bold text-[#1e1b4b] dark:text-amber-300">৳{paidRevenue.toLocaleString("en-US")}</span></div>
            <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"><div className="h-full rounded-full bg-gradient-to-r from-[#1e1b4b] via-teal-600 to-amber-500 transition-all duration-1000 ease-out" style={{ width: animateIn ? "82%" : "0%" }} /></div>
          </div>
        </section>

        <section className="rounded-2xl border border-amber-900/10 bg-white p-5 shadow-sm dark:border-amber-400/15 dark:bg-[#0D1224]/90">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">Consultations by Specialty</h2>
              <p className="text-[11px] text-slate-400">Most booked clinical departments</p>
            </div>
            <button type="button" onClick={() => jumpTo("departments")} className="text-[11px] font-semibold text-teal-700 hover:underline">Manage →</button>
          </div>
          <div className="mt-4 space-y-3">
            {(data.topSpecialties ?? []).length ? (data.topSpecialties ?? []).map((item) => {
              const pct = Math.max(Math.round((item.appointmentCount / maxSpec) * 100), 15);
              return (
                <div key={item.specialty} className="space-y-1">
                  <div className="flex justify-between text-xs"><span className="font-medium text-slate-700 dark:text-slate-200">{item.specialty}</span><span className="font-bold text-teal-700">{item.appointmentCount} visits</span></div>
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
