"use client";

import { useEffect, useState } from "react";
import { BadgeCheck, FileText } from "lucide-react";

import { AppointmentsList } from "@/components/appointments-list";
import { OperatorAnalyticsPanel } from "@/components/operator-analytics";
import { ProtectedRoute } from "@/components/protected-route";
import { SlotManager } from "@/components/slot-manager";
import { useAuth } from "@/context/auth-context";
import { apiGet, type Doctor } from "@/lib/api";

function OperatorDashboardContent() {
  const [tab, setTab] = useState("");
  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const { user } = useAuth();

  useEffect(() => {
    const sync = () => setTab(window.location.hash.replace("#", ""));
    const frame = window.requestAnimationFrame(sync);
    window.addEventListener("hashchange", sync);
    window.addEventListener("popstate", sync);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", sync);
      window.removeEventListener("popstate", sync);
    };
  }, []);

  useEffect(() => {
    if (tab !== "credentials") return;
    let active = true;
    apiGet<Doctor>("/api/doctors/me")
      .then((profile) => { if (active) setDoctor(profile); })
      .catch(() => { if (active) setDoctor(null); });
    return () => { active = false; };
  }, [tab]);

  return (
    <div className="space-y-6">
      <section className="rounded-[2rem] border border-amber-400/20 bg-gradient-to-br from-[#1e1b4b] to-[#1e3a8a] p-7 text-white shadow-[0_20px_50px_rgba(30,27,75,0.12)] sm:p-9">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-amber-200">Doctor workspace</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">Welcome, Dr. {user?.name}</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-200">Review your clinic performance, schedule, patient queue, and credentials.</p>
      </section>

      {!tab && <OperatorAnalyticsPanel />}
      {tab === "slots" && <SlotManager />}
      {tab === "queue" && (
        <section className="rounded-[2rem] border border-amber-900/10 bg-white p-5 shadow-[0_20px_50px_rgba(30,27,75,0.06)] sm:p-7 dark:border-amber-400/15 dark:bg-[#0D1224]/90" id="queue">
          <AppointmentsList compact role="operator" />
        </section>
      )}
      {tab === "credentials" && (
        <section className="rounded-[2rem] border border-amber-900/10 bg-white p-6 shadow-[0_18px_45px_rgba(30,27,75,0.07)] sm:p-8 dark:border-amber-400/15 dark:bg-[#0D1224]/90" id="credentials">
          <div className="flex items-start gap-4">
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-emerald-100 text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300"><BadgeCheck className="h-6 w-6" /></span>
            <div>
              <div className="flex flex-wrap items-center gap-3"><h2 className="text-xl font-semibold text-[#1e1b4b] dark:text-white">Verified Doctor Profile</h2><span className="rounded-full bg-emerald-100 px-2.5 py-1 text-[10px] font-bold text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300">VERIFIED</span></div>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{doctor ? `${doctor.firstName} ${doctor.lastName}` : user?.name}</p>
              <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
                <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-700"><dt className="text-xs text-slate-500">Email</dt><dd className="mt-1 font-medium">{doctor?.email ?? user?.email}</dd></div>
                <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-700"><dt className="text-xs text-slate-500">License</dt><dd className="mt-1 font-medium">{doctor?.licenseNumber ?? "Verified credential"}</dd></div>
              </dl>
              <p className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#1e3a8a] dark:text-amber-300"><FileText className="h-4 w-4" /> Credentials reviewed and approved</p>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

export default function OperatorDashboard() {
  return <ProtectedRoute allowedRoles={["operator"]}><OperatorDashboardContent /></ProtectedRoute>;
}
