"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CreditCard, Search } from "lucide-react";

import { AsyncStateBoundary } from "@/components/async-state-boundary";
import {
  apiGet,
  formatDateTime,
  populatedDoctor,
  recordId,
  type ApiPage,
  type PaymentTransaction,
} from "@/lib/api";
import { getApiErrorMessage } from "@/lib/auth-api";

export function PaymentHistory({ compact = false }: { compact?: boolean }) {
  const [payments, setPayments] = useState<PaymentTransaction[]>([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(0);
  const [status, setStatus] = useState("all");
  const [refreshKey, setRefreshKey] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams({ page: String(page), limit: "20" });
    if (status !== "all") params.set("status", status);
    apiGet<ApiPage<PaymentTransaction>>(`/api/payments?${params}`)
      .then((result) => {
        if (active) {
          setPayments(result.data);
          setPages(result.pagination.pages);
          setError(null);
        }
      })
      .catch((requestError: unknown) => {
        if (active) setError(getApiErrorMessage(requestError));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [page, refreshKey, status]);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><p className="text-xs font-bold uppercase tracking-[0.15em] text-teal-800">Secure transactions</p><h2 className="mt-2 text-xl font-semibold text-slate-950">{compact ? "Payment history" : "Transactions"}</h2></div>
        <div className="flex items-center gap-3">
          <label className="sr-only" htmlFor={compact ? "patient-payment-status" : "admin-payment-status"}>Filter transactions by status</label>
          <select className="field-control mt-0 py-2 text-sm" id={compact ? "patient-payment-status" : "admin-payment-status"} onChange={(event) => { setLoading(true); setPage(1); setStatus(event.target.value); }} value={status}>
            <option value="all">All statuses</option>
            <option value="paid">Paid</option>
            <option value="pending">Pending</option>
            <option value="failed">Failed</option>
            <option value="cancelled">Cancelled</option>
            <option value="verification_failed">Verification failed</option>
          </select>
          <button className="text-sm font-semibold text-teal-800 hover:underline" onClick={() => { setLoading(true); setError(null); setRefreshKey((current) => current + 1); }} type="button">Refresh</button>
        </div>
      </div>
      <div className="mt-5">
        {loading ? <AsyncStateBoundary state="loading" /> : error ? <AsyncStateBoundary state="error" message={error} /> : payments.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] border-collapse text-left text-sm">
              <thead><tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500"><th className="py-3 pr-4">Date</th><th className="py-3 pr-4">Specialist</th><th className="py-3 pr-4">Amount</th><th className="py-3 pr-4">Status</th><th className="py-3 pr-4">Reference</th>{compact && <th className="py-3">Receipt</th>}</tr></thead>
              <tbody>{payments.map((payment) => {
                const doctor = populatedDoctor(payment.doctorId);
                return <tr className="border-b border-slate-100 last:border-0" key={recordId(payment)}>
                  <td className="py-3 pr-4 text-slate-600">{formatDateTime(payment.createdAt)}</td>
                  <td className="py-3 pr-4 text-slate-700">{doctor ? `Dr. ${doctor.firstName} ${doctor.lastName}` : "Consultation"}</td>
                  <td className="py-3 pr-4 font-medium text-slate-900">{payment.amount} {payment.currency}</td>
                  <td className="py-3 pr-4"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${payment.status === "paid" ? "bg-emerald-100 text-emerald-800" : payment.status === "pending" ? "bg-amber-100 text-amber-900" : "bg-slate-100 text-slate-700"}`}>{payment.status.replaceAll("_", " ")}</span></td>
                  <td className="py-3 pr-4 font-mono text-xs text-slate-500"><span>{payment.tranId}</span><span className="block text-[10px]">{payment.providerTransactionId || payment.failureCode || recordId(payment)}</span></td>
                  {compact && <td className="py-3">{payment.status === "paid" ? <Link className="font-semibold text-teal-800 hover:underline" href={`/payments/receipt/${encodeURIComponent(recordId(payment))}`}>Print receipt</Link> : <span className="text-xs text-slate-400">Available after payment</span>}</td>}
                </tr>;
              })}</tbody>
            </table>
          </div>
        ) : (
          <div className="rounded-[1.5rem] border border-dashed border-amber-300/50 bg-gradient-to-br from-[#1e1b4b]/[0.03] to-amber-50/70 px-5 py-8 text-center">
            <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl border border-amber-300/50 bg-white text-[#1e3a8a] shadow-sm"><CreditCard className="h-5 w-5" /></span>
            <p className="mt-4 text-sm font-semibold text-slate-900">Your payment history starts with a visit.</p>
            <p className="mt-1 text-sm text-slate-500">Completed specialist bookings and payments will appear here.</p>
            <Link className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#1e3a8a] px-4 py-2.5 text-sm font-semibold text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#1e1b4b]" href="/doctors"><Search className="h-4 w-4" /> Browse Specialists →</Link>
          </div>
        )}
      </div>
      {pages > 1 && <div className="mt-4 flex items-center justify-center gap-3"><button className="rounded-lg border border-slate-300 px-3 py-2 text-sm disabled:opacity-40" disabled={page <= 1 || loading} onClick={() => { setLoading(true); setPage((value) => value - 1); }} type="button">Previous</button><span className="text-sm text-slate-600">Page {page} of {pages}</span><button className="rounded-lg border border-slate-300 px-3 py-2 text-sm disabled:opacity-40" disabled={page >= pages || loading} onClick={() => { setLoading(true); setPage((value) => value + 1); }} type="button">Next</button></div>}
    </section>
  );
}
