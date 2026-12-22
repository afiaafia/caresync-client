"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Check, Download, X } from "lucide-react";

import { AsyncStateBoundary } from "@/components/async-state-boundary";
import { ProtectedRoute } from "@/components/protected-route";
import {
  apiGet,
  populatedDoctor,
  recordId,
  type Appointment,
  type PaymentTransaction,
} from "@/lib/api";
import { getApiErrorMessage } from "@/lib/auth-api";

function formatSchedule(startsAt?: string, endsAt?: string) {
  if (!startsAt) return "Confirmed Consultation Slot";
  const startDate = new Date(startsAt);
  if (Number.isNaN(startDate.getTime())) return "Confirmed Consultation Slot";
  const endDate = endsAt ? new Date(endsAt) : startDate;
  const validEndDate = Number.isNaN(endDate.getTime()) ? startDate : endDate;
  const start = startDate;
  const end = validEndDate;
  const date = new Intl.DateTimeFormat("en-CA", { year: "numeric", month: "2-digit", day: "2-digit" }).format(start);
  const time = new Intl.DateTimeFormat(undefined, { hour: "2-digit", minute: "2-digit", hour12: false }).format;
  return `${date} · ${time(start)} - ${time(end)}`;
}

function ResultContent({
  paymentId,
  callbackStatus,
}: {
  paymentId?: string;
  callbackStatus?: string;
}) {
  const [payment, setPayment] = useState<PaymentTransaction | null>(null);
  const [appointment, setAppointment] = useState<Appointment | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(Boolean(paymentId));

  useEffect(() => {
    if (!paymentId) {
      return undefined;
    }
    let active = true;
    const load = async () => {
      try {
        const transaction = await apiGet<PaymentTransaction>(`/api/payments/${encodeURIComponent(paymentId)}`);
        if (!active) return;
        setPayment(transaction);
        const appointmentId =
          typeof transaction.appointmentId === "string"
            ? transaction.appointmentId
            : recordId(transaction.appointmentId);
        if (typeof transaction.appointmentId !== "string") setAppointment(transaction.appointmentId);
        if (appointmentId) {
          try {
            const appointmentResult = await apiGet<Appointment>(`/api/appointments/${encodeURIComponent(appointmentId)}`);
            if (active) setAppointment(appointmentResult);
          } catch {
            // The payment receipt may still be shown if appointment detail is unavailable.
          }
        }
        setError(null);
      } catch (requestError: unknown) {
        if (active) setError(getApiErrorMessage(requestError));
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => { active = false; };
  }, [paymentId]);

  if (loading) {
    return <main className="mx-auto flex min-h-[70vh] w-full max-w-[440px] items-center px-4"><AsyncStateBoundary state="loading" /></main>;
  }

  const paid = payment?.status === "paid" || callbackStatus === "success";
  const cancelled = payment?.status === "cancelled" || callbackStatus === "cancelled";
  const failed = payment?.status === "failed" || payment?.status === "verification_failed" || callbackStatus === "failed";
  const doctor = payment ? populatedDoctor(payment.doctorId) : appointment ? populatedDoctor(appointment.doctor) : null;
  const transactionId = payment?.tranId || payment?.providerTransactionId || paymentId || "Unavailable";
  const amount = payment?.amount ?? (typeof appointment?.consultationFee === "number" ? appointment.consultationFee : 0);

  return (
    <main className="flex min-h-[70vh] flex-1 items-center px-3 py-8 sm:px-6">
      <section aria-live="polite" className="mx-auto w-full max-w-[440px] rounded-[2rem] border border-amber-900/12 bg-white/90 p-5 text-center shadow-[0_24px_60px_rgba(30,27,75,0.12)] backdrop-blur-2xl sm:p-6 dark:border-amber-400/20 dark:bg-[#0d1428]/90">
        {paid ? (
          <>
            <span aria-hidden="true" className="mx-auto flex size-12 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600"><Check className="size-6 stroke-[3]" /></span>
            <span className="mt-3 inline-flex rounded-full border border-emerald-300/50 bg-emerald-50 px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-emerald-800 dark:bg-emerald-400/10 dark:text-emerald-300">Payment Verified &amp; Slot Confirmed</span>
            <h1 className="mt-3 text-2xl font-semibold tracking-tight text-slate-950 dark:text-white">Appointment Confirmed!</h1>
            <p className="mx-auto mt-2 max-w-sm text-xs leading-5 text-slate-600 dark:text-slate-300">Your consultation booking has been paid and locked against double-booking.</p>

            <dl className="mt-4 space-y-2.5 rounded-2xl border border-amber-900/10 bg-slate-50/80 p-4 text-left text-xs dark:border-amber-400/15 dark:bg-slate-900/70">
              <div className="flex items-center justify-between gap-3"><dt className="text-slate-500">Transaction ID</dt><dd className="break-all text-right font-mono font-bold text-slate-900 dark:text-white">{transactionId}</dd></div>
              <div className="flex items-center justify-between gap-3"><dt className="text-slate-500">Amount Paid</dt><dd className="font-bold text-[#1e1b4b] dark:text-amber-300">৳{amount}</dd></div>
              <div className="flex items-center justify-between gap-3"><dt className="text-slate-500">Specialist</dt><dd className="text-right font-semibold text-slate-900 dark:text-white">{doctor ? `Dr. ${doctor.firstName} ${doctor.lastName}` : "CareSync consultation"}</dd></div>
              <div className="flex items-center justify-between gap-3"><dt className="text-slate-500">Schedule</dt><dd className="text-right font-semibold text-slate-900 dark:text-white">{appointment ? formatSchedule(appointment.startsAt, appointment.endsAt) : "Schedule unavailable"}</dd></div>
            </dl>

            <div className="mt-5 grid grid-cols-2 gap-2.5">
              {paymentId && (
                <Link className="inline-flex h-10 items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-[#1e3a8a]/25 bg-white/70 px-3 text-xs font-semibold text-[#1e3a8a] backdrop-blur-xl transition hover:-translate-y-0.5 dark:border-amber-400/25 dark:bg-slate-950/40 dark:text-amber-300" href={`/payments/receipt/${encodeURIComponent(paymentId)}`}>
                  <Download className="size-4" />Download PDF Receipt
                </Link>
              )}
              <Link className="inline-flex h-10 items-center justify-center whitespace-nowrap rounded-xl bg-gradient-to-r from-[#1e1b4b] to-[#1e3a8a] px-3 text-xs font-semibold text-amber-100 ring-1 ring-amber-400/30 transition hover:-translate-y-0.5" href="/dashboard/patient">Go to Dashboard</Link>
            </div>
          </>
        ) : (
          <>
            <span aria-hidden="true" className={`mx-auto flex size-12 items-center justify-center rounded-full ${cancelled ? "bg-amber-500/15 text-amber-700" : "bg-rose-500/15 text-rose-600"}`}>
              {cancelled ? <X className="size-6" /> : <X className="size-6" />}
            </span>
            <span className={`mt-3 inline-flex rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wide ${cancelled ? "bg-amber-100 text-amber-900" : "bg-rose-100 text-rose-800"}`}>{cancelled ? "Payment Cancelled" : "Payment Not Confirmed"}</span>
            <h1 className="mt-3 text-2xl font-semibold tracking-tight text-slate-950 dark:text-white">{cancelled ? "Payment Cancelled" : failed ? "Payment Failed" : "Payment Not Confirmed"}</h1>
            <p className="mt-2 text-xs leading-5 text-slate-600 dark:text-slate-300">{error ? `The transaction could not be verified: ${error}` : "No successful payment was recorded for this checkout."}</p>
            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <Link className="inline-flex h-10 items-center justify-center whitespace-nowrap rounded-xl border border-slate-300 px-3 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-200" href="/appointments">View appointments</Link>
              <Link className="inline-flex h-10 items-center justify-center whitespace-nowrap rounded-xl bg-gradient-to-r from-[#1e1b4b] to-[#1e3a8a] px-3 text-xs font-semibold text-amber-100 ring-1 ring-amber-400/30" href="/dashboard/patient">Go to Dashboard</Link>
            </div>
          </>
        )}
      </section>
    </main>
  );
}

export function PaymentResult({ paymentId, callbackStatus }: { paymentId?: string; callbackStatus?: string }) {
  return <ProtectedRoute allowedRoles={["user"]}><ResultContent paymentId={paymentId} callbackStatus={callbackStatus} /></ProtectedRoute>;
}
