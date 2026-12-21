"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { AsyncStateBoundary } from "@/components/async-state-boundary";
import { ProtectedRoute } from "@/components/protected-route";
import { apiGet, type PaymentTransaction } from "@/lib/api";
import { getApiErrorMessage } from "@/lib/auth-api";

function ResultContent({
  paymentId,
  callbackStatus,
}: {
  paymentId?: string;
  callbackStatus?: string;
}) {
  const [payment, setPayment] = useState<PaymentTransaction | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(Boolean(paymentId));

  useEffect(() => {
    if (!paymentId) return;
    let active = true;
    const load = async () => {
      try {
        const result = await apiGet<PaymentTransaction>(`/api/payments/${encodeURIComponent(paymentId)}`);
        if (active) {
          setPayment(result);
          setError(null);
        }
      } catch (requestError) {
        if (active) setError(getApiErrorMessage(requestError));
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [paymentId]);

  if (loading) {
    return <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-16"><AsyncStateBoundary state="loading" /></main>;
  }

  const paid = payment?.status === "paid";
  const cancelled = payment?.status === "cancelled" || callbackStatus === "cancelled";
  const title = paid ? "Payment confirmed" : cancelled ? "Payment cancelled" : "Payment not confirmed";

  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-14 sm:px-6">
      <section aria-live="polite" className="glass-surface rounded-3xl p-7 text-center sm:p-10">
        <span aria-hidden="true" className={`mx-auto flex size-14 items-center justify-center rounded-full text-2xl font-bold ${paid ? "bg-emerald-100 text-emerald-800" : cancelled ? "bg-amber-100 text-amber-900" : "bg-rose-100 text-rose-800"}`}>{paid ? "✓" : cancelled ? "↩" : "!"}</span>
        <h1 className="mt-5 text-2xl font-semibold text-slate-950">{title}</h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          {paid
            ? "SSLCommerz confirmed this transaction with the CareSync server."
            : cancelled
              ? "No successful payment was recorded for this checkout."
              : error
                ? `The transaction could not be verified: ${error}`
                : payment
                  ? `The server reports this transaction as ${payment.status.replaceAll("_", " ")}. No payment success is shown.`
                  : "CareSync could not verify a payment transaction. No payment success is shown."}
        </p>
        {payment && <p className="mt-4 text-sm font-medium text-slate-700">{payment.amount} {payment.currency} · Reference {payment.tranId ?? payment.id ?? payment._id}</p>}
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link className="rounded-xl bg-teal-800 px-5 py-3 text-sm font-semibold text-white hover:bg-teal-900" href="/appointments">View appointments</Link>
          {paid && paymentId && <Link className="rounded-xl border border-teal-200 px-5 py-3 text-sm font-semibold text-teal-900 hover:bg-teal-50" href={`/payments/receipt/${encodeURIComponent(paymentId)}`}>Print receipt</Link>}
          {!paid && <Link className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-white" href="/dashboard/patient">Patient dashboard</Link>}
        </div>
      </section>
    </main>
  );
}

export function PaymentResult({ paymentId, callbackStatus }: { paymentId?: string; callbackStatus?: string }) {
  return <ProtectedRoute allowedRoles={["user"]}><ResultContent paymentId={paymentId} callbackStatus={callbackStatus} /></ProtectedRoute>;
}
