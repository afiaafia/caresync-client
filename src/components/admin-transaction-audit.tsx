"use client";

import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { AsyncStateBoundary } from "@/components/async-state-boundary";
import { apiGet, recordId, type ApiPage, type PaymentTransaction } from "@/lib/api";
import { getApiErrorMessage } from "@/lib/auth-api";

export function AdminTransactionAudit() {
  const [items, setItems] = useState<PaymentTransaction[]>([]);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const perPage = 10;
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    apiGet<ApiPage<PaymentTransaction>>("/api/payments?limit=100")
      .then((res) => {
        if (!active) return;
        setItems(res.data ?? []);
        setError(null);
      })
      .catch((err: unknown) => {
        if (active) setError(getApiErrorMessage(err));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  const q = query.trim().toLowerCase();
  const filtered = q
    ? items.filter((t) => `${t.tranId} ${t.status} ${t.providerTransactionId ?? ""}`.toLowerCase().includes(q))
    : items;
  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const paged = filtered.slice((page - 1) * perPage, page * perPage);

  return (
    <section className="rounded-[2rem] border border-white/60 bg-white/85 p-5 shadow-[0_24px_60px_rgba(30,27,75,0.07)] backdrop-blur-xl sm:p-7 dark:border-amber-400/20 dark:bg-[#0D1224]/85" id="transactions">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#1e1b4b] dark:text-amber-300">Transaction Audit</h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Monitor all SSLCommerz payment records and settlement timestamps</p>
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input className="field-control mt-0 pl-8 text-xs" placeholder="Search transaction ID or status..." value={query} onChange={(e) => { setQuery(e.target.value); setPage(1); }} />
        </div>
      </div>

      <div className="mt-5">
        {loading ? <AsyncStateBoundary state="loading" /> : error ? <AsyncStateBoundary state="error" message={error} /> : paged.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[740px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:border-slate-800">
                  <th className="py-3 pl-2 pr-3">Transaction ID</th>
                  <th className="py-3 pr-3">Gateway</th>
                  <th className="py-3 pr-3">Amount</th>
                  <th className="py-3 pr-3">Status</th>
                  <th className="py-3 text-right">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {paged.map((tx) => {
                  const id = recordId(tx);
                  const dt = new Date(tx.paidAt || tx.createdAt);
                  const ts = Number.isNaN(dt.getTime()) ? "—" : dt.toLocaleString("en-US", { month: "numeric", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit", second: "2-digit", hour12: true });
                  const isPaid = tx.status === "paid";
                  const isPending = tx.status === "pending";
                  return (
                    <tr key={id} className="transition-colors duration-200 hover:bg-slate-50/70 dark:hover:bg-slate-900/40">
                      <td className="py-4 pl-2 pr-3 font-mono text-xs font-semibold text-slate-900 dark:text-white">{tx.tranId}</td>
                      <td className="py-4 pr-3 text-xs text-slate-600 dark:text-slate-300">SSLCommerz</td>
                      <td className="py-4 pr-3 font-semibold text-slate-800 dark:text-slate-200">৳{Number(tx.amount ?? 0).toLocaleString("en-US")}</td>
                      <td className="py-4 pr-3">
                        <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold capitalize ${isPaid ? "border border-emerald-200/80 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300" : isPending ? "border border-amber-200/80 bg-amber-500/10 text-amber-800 dark:text-amber-300" : "border border-rose-200/80 bg-rose-500/10 text-rose-700 dark:text-rose-300"}`}>
                          {tx.status.replaceAll("_", " ")}
                        </span>
                      </td>
                      <td className="py-4 text-right font-mono text-xs text-slate-500 dark:text-slate-400">{ts}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 text-xs text-slate-500 dark:border-slate-800">
              <span>Items per page: <strong className="text-slate-700 dark:text-slate-200">{perPage}</strong> · Total: <strong className="text-slate-700 dark:text-slate-200">{filtered.length}</strong></span>
              <div className="inline-flex items-center gap-1.5">
                <button type="button" disabled={page <= 1} onClick={() => setPage((c) => Math.max(1, c - 1))} className="rounded-lg border border-slate-200 px-2.5 py-1 text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200">Previous</button>
                <span className="rounded-lg bg-[#1e1b4b] px-2.5 py-1 font-semibold text-amber-200">{page} / {totalPages}</span>
                <button type="button" disabled={page >= totalPages} onClick={() => setPage((c) => c + 1)} className="rounded-lg border border-slate-200 px-2.5 py-1 text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200">Next</button>
              </div>
            </div>
          </div>
        ) : <AsyncStateBoundary state="empty" message="No matching transactions found." />}
      </div>
    </section>
  );
}
