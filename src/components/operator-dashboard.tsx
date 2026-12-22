"use client";
import { useEffect, useState } from "react";

import { AppointmentsList } from "@/components/appointments-list";
import { OperatorAnalyticsPanel } from "@/components/operator-analytics";
import { ProtectedRoute } from "@/components/protected-route";
import { SlotManager } from "@/components/slot-manager";
import { useAuth } from "@/context/auth-context";

function OperatorDashboardContent() {
  const [tab, setTab] = useState("");
  useEffect(() => {
    const sync = () => setTab(window.location.hash.replace("#", ""));
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);
  const { user } = useAuth();
  return (
    <div className="space-y-6">
      <section id="profile" className="rounded-[2rem] border border-amber-400/20 bg-gradient-to-br from-[#1e1b4b] to-[#1e3a8a] p-7 text-white shadow-[0_20px_50px_rgba(30,27,75,0.12)] sm:p-9">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-teal-200">Doctor workspace</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">Welcome, Dr. {user?.name}</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-200">Review your appointment queue and manage the availability patients can book.</p>
      </section>
      {!tab && <OperatorAnalyticsPanel />}
      {tab === "queue" && (
        <section className="rounded-[2rem] border border-amber-900/10 bg-white p-5 shadow-[0_20px_50px_rgba(30,27,75,0.06)] sm:p-7 dark:border-amber-400/15 dark:bg-[#0D1224]/90" id="queue">
          <AppointmentsList compact role="operator" />
        </section>
      )}
      {tab === "slots" && <SlotManager />}
    </div>
  );
}

export default function OperatorDashboard() {
  return <ProtectedRoute allowedRoles={["operator"]}><OperatorDashboardContent /></ProtectedRoute>;
}
