"use client";

import Link from "next/link";

import { AppointmentsList } from "@/components/appointments-list";
import { PaymentHistory } from "@/components/payment-history";
import { ProtectedRoute } from "@/components/protected-route";
import { useAuth } from "@/context/auth-context";

function PatientDashboardContent() {
  const { user } = useAuth();
  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-3xl bg-gradient-to-br from-teal-900 to-teal-700 p-7 text-white sm:p-9">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-teal-100">Patient dashboard</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">Welcome, {user?.name}</h1>
        <p className="mt-3 max-w-xl text-sm leading-6 text-teal-50/90">Your appointments and care options, together in one place.</p>
        <Link className="mt-6 inline-flex rounded-xl bg-white px-5 py-3 text-sm font-semibold text-teal-900 transition hover:bg-teal-50" href="/doctors">Find a specialist</Link>
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
        <AppointmentsList compact role="user" />
      </section>
      <section className="grid gap-4 md:grid-cols-2">
        <article className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="font-semibold text-slate-950">Profile information</h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">Keep your contact details and avatar current for your CareSync account.</p>
          <Link className="mt-4 inline-flex text-sm font-semibold text-teal-800 hover:underline" href="/profile">Manage profile →</Link>
        </article>
        <article className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="font-semibold text-slate-950">Medical history</h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">View completed appointment records, consultation notes, and prescriptions shared by your care team.</p>
          <Link className="mt-4 inline-flex text-sm font-semibold text-teal-800 hover:underline" href="/medical-records">Open medical records →</Link>
        </article>
      </section>
      <PaymentHistory compact />
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="font-semibold text-slate-950">Are you a healthcare professional?</h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">Submit your credentials for administrator review. Doctor access is enabled only after approval.</p>
        <Link className="mt-4 inline-flex rounded-xl border border-teal-700 px-4 py-2.5 text-sm font-semibold text-teal-800 hover:bg-teal-50" href="/doctor-application">Apply to join CareSync</Link>
      </section>
    </div>
  );
}

export default function PatientDashboard() {
  return <ProtectedRoute allowedRoles={["user"]}><PatientDashboardContent /></ProtectedRoute>;
}
