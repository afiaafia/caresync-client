"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, BadgeDollarSign, CalendarCheck, CalendarClock, FileHeart, Sparkles, Stethoscope, UserCheck } from "lucide-react";

import { AppointmentsList } from "@/components/appointments-list";
import { PaymentHistory } from "@/components/payment-history";
import { ProtectedRoute } from "@/components/protected-route";
import { useAuth } from "@/context/auth-context";
import { apiGet, type ApiPage, type Appointment, type PaymentTransaction } from "@/lib/api";

function PatientDashboardContent() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [payments, setPayments] = useState<PaymentTransaction[]>([]);

  useEffect(() => {
    let active = true;
    Promise.all([
      apiGet<ApiPage<Appointment>>("/api/appointments?page=1&limit=100"),
      apiGet<ApiPage<PaymentTransaction>>("/api/payments?page=1&limit=100"),
    ])
      .then(([appointmentResult, paymentResult]) => {
        if (!active) return;
        setAppointments(appointmentResult.data);
        setPayments(paymentResult.data);
      })
      .catch(() => {
        if (!active) return;
        setAppointments([]);
        setPayments([]);
      });
    return () => {
      active = false;
    };
  }, []);

  const upcomingCount = appointments.filter((appointment) => appointment.status === "booked").length;
  const completedCount = appointments.filter((appointment) => appointment.status === "completed").length;
  const totalPaidAmount = payments.filter((payment) => payment.status === "paid").reduce((total, payment) => total + payment.amount, 0);

  return (
    <div className="space-y-6 pt-4">
      <section className="relative overflow-hidden rounded-[2rem] border border-amber-300/25 bg-gradient-to-br from-[#1e1b4b] via-[#1e3a8a] to-[#0f172a] p-7 text-white shadow-[0_20px_50px_rgba(30,27,75,0.18)] sm:p-9">
        <svg aria-hidden="true" className="absolute inset-y-0 right-0 h-full w-[55%] text-white/[0.07]" fill="none" viewBox="0 0 500 220">
          <path d="M0 118h78l24-52 35 104 38-78 28 26h297" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="7" />
        </svg>
        <div className="relative">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-amber-200">Patient dashboard</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Welcome, {user?.name}</h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-blue-50/85">Your appointments and care options, together in one place.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link className="inline-flex items-center gap-2 rounded-xl bg-amber-300 px-5 py-3 text-sm font-semibold text-[#1e1b4b] shadow-lg shadow-amber-950/20 transition-all duration-300 hover:-translate-y-0.5 hover:bg-amber-200" href="/doctors">Find a Specialist <ArrowRight className="h-4 w-4" /></Link>
            <Link className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur transition-all duration-300 hover:-translate-y-0.5 hover:border-amber-300/60 hover:bg-white/15" href="/ai-assistant"><Sparkles className="h-4 w-4" /> AI Health Assistant</Link>
          </div>
          <div className="mt-7 flex flex-wrap gap-3">
            <div className="flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2.5 text-sm backdrop-blur-md"><CalendarClock className="h-4 w-4 text-amber-300" /><strong>{upcomingCount}</strong> Upcoming</div>
            <div className="flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2.5 text-sm backdrop-blur-md"><CalendarCheck className="h-4 w-4 text-amber-300" /><strong>{completedCount}</strong> Completed</div>
            <div className="flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2.5 text-sm backdrop-blur-md"><BadgeDollarSign className="h-4 w-4 text-amber-300" /><strong>৳{totalPaidAmount}</strong> Paid</div>
          </div>
        </div>
      </section>
      <section className="rounded-[2rem] border border-amber-900/10 bg-white p-5 shadow-[0_20px_50px_rgba(30,27,75,0.06)] sm:p-7 dark:border-amber-400/15 dark:bg-[#0D1224]/90">
        <AppointmentsList compact role="user" />
      </section>
      <section className="grid gap-4 md:grid-cols-2">
        <article className="rounded-[2rem] border border-amber-900/10 bg-white p-6 shadow-[0_20px_50px_rgba(30,27,75,0.06)] transition-all duration-300 hover:-translate-y-1 hover:border-amber-500/40 hover:shadow-[0_12px_30px_rgba(30,27,75,0.08)] dark:border-amber-400/15 dark:bg-[#0D1224]/90">
          <div className="flex items-start gap-4">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#1e1b4b]/10 text-[#1e3a8a]"><UserCheck className="h-5 w-5" /></span>
            <div><h2 className="font-semibold text-slate-950">Profile information</h2><p className="mt-2 text-sm leading-6 text-slate-600">Keep your contact details and avatar current for your CareSync account.</p><Link className="mt-4 inline-flex text-sm font-semibold text-[#1e3a8a] hover:underline" href="/profile">Manage profile →</Link></div>
          </div>
        </article>
        <article className="rounded-[2rem] border border-amber-900/10 bg-white p-6 shadow-[0_20px_50px_rgba(30,27,75,0.06)] transition-all duration-300 hover:-translate-y-1 hover:border-amber-500/40 hover:shadow-[0_12px_30px_rgba(30,27,75,0.08)] dark:border-amber-400/15 dark:bg-[#0D1224]/90">
          <div className="flex items-start gap-4">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-amber-100 text-amber-700"><FileHeart className="h-5 w-5" /></span>
            <div><h2 className="font-semibold text-slate-950">Medical history</h2><p className="mt-2 text-sm leading-6 text-slate-600">View completed appointment records, consultation notes, and prescriptions shared by your care team.</p><Link className="mt-4 inline-flex text-sm font-semibold text-[#1e3a8a] hover:underline" href="/medical-records">Open medical records →</Link></div>
          </div>
        </article>
      </section>
      <PaymentHistory compact />
      <section className="flex flex-col gap-4 rounded-[1.5rem] border border-amber-900/10 bg-white p-5 shadow-[0_20px_50px_rgba(30,27,75,0.06)] sm:flex-row sm:items-center dark:border-amber-400/15 dark:bg-[#0D1224]/90">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-[#1e1b4b] to-[#1e3a8a] text-amber-300"><Stethoscope className="h-5 w-5" /></span>
        <div className="min-w-0 flex-1"><h2 className="font-semibold text-slate-950">Are you a healthcare professional?</h2><p className="mt-1 text-sm text-slate-600">Submit your credentials for administrator review.</p></div>
        <Link className="inline-flex shrink-0 items-center justify-center rounded-xl bg-[#1e3a8a] px-4 py-2.5 text-sm font-semibold text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#1e1b4b] hover:shadow-lg" href="/doctor-application">Apply to join CareSync <ArrowRight className="ml-2 h-4 w-4" /></Link>
      </section>
    </div>
  );
}

export default function PatientDashboard() {
  return <ProtectedRoute allowedRoles={["user"]}><PatientDashboardContent /></ProtectedRoute>;
}
