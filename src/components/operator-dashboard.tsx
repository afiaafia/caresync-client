"use client";

import { AppointmentsList } from "@/components/appointments-list";
import { ProtectedRoute } from "@/components/protected-route";
import { SlotManager } from "@/components/slot-manager";
import { useAuth } from "@/context/auth-context";

function OperatorDashboardContent() {
  const { user } = useAuth();
  return (
    <div className="space-y-6">
      <section className="rounded-3xl bg-gradient-to-br from-slate-950 to-teal-900 p-7 text-white sm:p-9">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-teal-200">Doctor workspace</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">Welcome, Dr. {user?.name}</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-200">Review your appointment queue and manage the availability patients can book.</p>
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7" id="schedule">
        <AppointmentsList compact role="operator" />
      </section>
      <SlotManager />
      <section className="rounded-2xl border border-amber-200 bg-amber-50 p-6">
        <h2 className="font-semibold text-amber-950">Clinical notes and earnings</h2>
        <p className="mt-2 text-sm leading-6 text-amber-900">The current API does not provide patient identity/history details, consultation notes, prescriptions, or earnings data. These workflows are not available in this dashboard.</p>
      </section>
    </div>
  );
}

export default function OperatorDashboard() {
  return <ProtectedRoute allowedRoles={["operator"]}><OperatorDashboardContent /></ProtectedRoute>;
}
