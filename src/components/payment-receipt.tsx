"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { AsyncStateBoundary } from "@/components/async-state-boundary";
import { ProtectedRoute } from "@/components/protected-route";
import { useAuth } from "@/context/auth-context";
import { apiGet, formatDateTime, populatedDoctor, recordId, type PaymentTransaction } from "@/lib/api";
import { getApiErrorMessage } from "@/lib/auth-api";

function ReceiptContent({ paymentId }: { paymentId: string }) {
  const { user } = useAuth();
  const [payment, setPayment] = useState<PaymentTransaction | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    apiGet<PaymentTransaction>(`/api/payments/${encodeURIComponent(paymentId)}`)
      .then((result) => {
        if (active) {
          setPayment(result);
          setError(null);
        }
      })
      .catch((requestError: unknown) => {
        if (active) setError(getApiErrorMessage(requestError));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [paymentId]);

  if (loading) return <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-12"><AsyncStateBoundary state="loading" /></main>;
  if (error) return <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-12"><AsyncStateBoundary state="error" message={error} /></main>;
  if (!payment || payment.status !== "paid") {
    return <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-12"><AsyncStateBoundary state="error" message="A receipt is available only after the server confirms payment." /></main>;
  }

  const doctor = populatedDoctor(payment.doctorId);

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-12 sm:px-6">
      <section className="glass-surface rounded-3xl p-6 sm:p-9">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div><p className="text-xs font-bold uppercase tracking-[0.16em] text-teal-800">CareSync · Payment receipt</p><h1 className="mt-2 text-3xl font-semibold text-slate-950">Payment confirmed</h1></div>
          <span className="rounded-full bg-emerald-100 px-3 py-1 text-sm font-semibold text-emerald-800">Paid</span>
        </div>
        <dl className="mt-8 grid gap-5 border-y border-slate-200 py-6 sm:grid-cols-2">
          <div><dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">Patient</dt><dd className="mt-1 text-sm font-medium text-slate-900">{user?.name}</dd><dd className="text-sm text-slate-600">{user?.email}</dd></div>
          <div><dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">Specialist</dt><dd className="mt-1 text-sm font-medium text-slate-900">{doctor ? `Dr. ${doctor.firstName} ${doctor.lastName}` : "CareSync consultation"}</dd></div>
          <div><dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">Transaction reference</dt><dd className="mt-1 break-all font-mono text-sm text-slate-900">{payment.tranId}</dd></div>
          <div><dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">Payment date</dt><dd className="mt-1 text-sm text-slate-900">{formatDateTime(payment.paidAt ?? payment.createdAt)}</dd></div>
          <div><dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">Provider reference</dt><dd className="mt-1 break-all font-mono text-sm text-slate-900">{payment.providerTransactionId || "Not supplied"}</dd></div>
          <div><dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">Receipt ID</dt><dd className="mt-1 break-all font-mono text-sm text-slate-900">{recordId(payment)}</dd></div>
        </dl>
        <div className="mt-6 flex items-end justify-between gap-4">
          <span className="text-sm font-medium text-slate-600">Consultation payment</span>
          <span className="text-2xl font-semibold text-slate-950">{payment.amount.toLocaleString()} {payment.currency}</span>
        </div>
        <p className="mt-6 text-xs leading-5 text-slate-500">This receipt is generated from a payment transaction confirmed by the CareSync server. Use your browser’s print dialog to save a PDF copy.</p>
        <div className="no-print mt-7 flex flex-wrap gap-3">
          <button className="rounded-xl bg-teal-800 px-5 py-3 text-sm font-semibold text-white hover:bg-teal-900" onClick={() => window.print()} type="button">Print / Save PDF</button>
          <Link className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-white" href="/dashboard/patient">Back to dashboard</Link>
        </div>
      </section>
    </main>
  );
}

export function PaymentReceipt({ paymentId }: { paymentId: string }) {
  return <ProtectedRoute allowedRoles={["user"]}><ReceiptContent paymentId={paymentId} /></ProtectedRoute>;
}
