"use client";

import { useCallback, useEffect, useState } from "react";
import { Ban, Eye, Search, X } from "lucide-react";
import { AsyncStateBoundary } from "@/components/async-state-boundary";
import { useToast } from "@/components/toast-provider";
import { apiGet, apiPatch, recordId, type ApiPage, type Appointment } from "@/lib/api";
import { getApiErrorMessage } from "@/lib/auth-api";

export function AdminBookingsTable() {
  const { notify } = useToast();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [userMap, setUserMap] = useState<Record<string, { name: string; email: string; image?: string | null }>>({});
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const perPage = 8;
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [previewAppt, setPreviewAppt] = useState<Appointment | null>(null);

  const load = useCallback(async () => {
    try {
      const [apptRes, usersRes] = await Promise.all([
        apiGet<ApiPage<Appointment>>("/api/appointments?limit=100"),
        apiGet<ApiPage<{ id: string; name?: string; email?: string; image?: string | null }>>("/api/admin/users?limit=100").catch(() => ({ data: [] })),
      ]);
      setAppointments(apptRes.data ?? []);
      const map: Record<string, { name: string; email: string; image?: string | null }> = {};
      for (const u of usersRes.data ?? []) {
        map[u.id] = { name: u.name || "CareSync Patient", email: u.email || "patient@caresync.com", image: u.image ?? null };
      }
      setUserMap(map);
      setError(null);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const cancelBooking = async (appt: Appointment) => {
    const id = recordId(appt);
    setBusyId(id);
    try {
      await apiPatch(`/api/appointments/${encodeURIComponent(id)}/status`, {
        status: "cancelled",
        cancellationReason: "Cancelled by administrator",
      });
      notify("Booking cancelled.", "success");
      await load();
    } catch (err) {
      notify(getApiErrorMessage(err), "error");
    } finally {
      setBusyId(null);
    }
  };

  const q = query.trim().toLowerCase();
  const filtered = q
    ? appointments.filter((a) => {
        const pat = userMap[String(a.patientId)] ?? { name: "", email: "" };
        const docName = typeof a.doctor === "object" && a.doctor ? `${a.doctor.firstName} ${a.doctor.lastName} ${a.doctor.specialization ?? ""}` : "";
        return `${pat.name} ${pat.email} ${docName} ${a.status} ${a.paymentStatus ?? ""}`.toLowerCase().includes(q);
      })
    : appointments;
  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const paged = filtered.slice((page - 1) * perPage, page * perPage);

  return (
    <section className="rounded-[2rem] border border-white/60 bg-white/85 p-5 shadow-[0_24px_60px_rgba(30,27,75,0.07)] backdrop-blur-xl sm:p-7 dark:border-amber-400/20 dark:bg-[#0D1224]/85" id="bookings">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#1e1b4b] dark:text-amber-300">All System Bookings</h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Monitor every patient appointment across all clinics and specialists</p>
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input className="field-control mt-0 pl-8 text-xs" placeholder="Search patient, doctor, dept..." value={query} onChange={(e) => { setQuery(e.target.value); setPage(1); }} />
        </div>
      </div>

      <div className="mt-5">
        {loading ? <AsyncStateBoundary state="loading" /> : error ? <AsyncStateBoundary state="error" message={error} /> : paged.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:border-slate-800">
                  <th className="py-3 pl-2 pr-3">Patient</th>
                  <th className="py-3 pr-3">Specialist</th>
                  <th className="py-3 pr-3">Schedule &amp; Mode</th>
                  <th className="py-3 pr-3">Fee</th>
                  <th className="py-3 pr-3">Payment</th>
                  <th className="py-3 pr-3">Status</th>
                  <th className="py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {paged.map((appt) => {
                  const id = recordId(appt);
                  const pat = userMap[String(appt.patientId)] ?? { name: "CareSync Patient", email: "patient@caresync.com" };
                  const doc = typeof appt.doctor === "object" && appt.doctor ? appt.doctor : null;
                  const docName = doc ? `Dr. ${doc.firstName} ${doc.lastName}` : "CareSync Specialist";
                  const deptName = doc && typeof doc.department === "object" && doc.department ? doc.department.name : doc?.specialization ?? "General";
                  const dt = new Date(appt.startsAt);
                  const dateStr = Number.isNaN(dt.getTime()) ? "" : `${dt.toISOString().slice(0, 10)} · ${dt.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false })}`;
                  const pay = (appt.paymentStatus ?? "unpaid").toLowerCase();
                  const st = appt.status;
                  const statusLabel = st === "booked" ? "Confirmed" : st === "in_progress" ? "In Progress" : st === "completed" ? "Completed" : "Cancelled";
                  return (
                    <tr key={id} className="transition-colors duration-200 hover:bg-slate-50/70 dark:hover:bg-slate-900/40">
                      <td className="py-3.5 pl-2 pr-3">
                        <div className="flex items-center gap-2.5">
                          {pat.image ? (
                            <img alt={pat.name} src={pat.image} referrerPolicy="no-referrer" className="size-8 shrink-0 rounded-full object-cover ring-2 ring-amber-400/50 ring-offset-1 transition-transform duration-300 hover:scale-110" />
                          ) : (
                            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#1e1b4b] to-[#2e2a6e] text-[11px] font-bold text-amber-200 ring-2 ring-amber-400/50 ring-offset-1 transition-transform duration-300 hover:scale-110">{(pat.name?.[0] || "P").toUpperCase()}</span>
                          )}
                          <div>
                            <p className="font-semibold text-slate-900 dark:text-white">{pat.name}</p>
                            <p className="text-xs text-slate-400">{pat.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 pr-3">
                        <div className="flex items-center gap-2.5">
                          {doc?.imageUrl ? (
                            <img alt={docName} src={doc.imageUrl} referrerPolicy="no-referrer" className="size-8 shrink-0 rounded-full object-cover ring-2 ring-teal-500/40 ring-offset-1 transition-transform duration-300 hover:scale-110" />
                          ) : (
                            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-teal-50 text-[11px] font-bold text-teal-800 ring-2 ring-teal-500/40 ring-offset-1 transition-transform duration-300 hover:scale-110">{(doc?.firstName?.[0] || "D").toUpperCase()}</span>
                          )}
                          <div>
                            <p className="font-semibold text-slate-800 dark:text-slate-200">{docName}</p>
                            <p className="text-xs text-slate-400">{deptName}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 pr-3">
                        <p className="font-mono text-xs font-medium text-slate-700 dark:text-slate-300">{dateStr}</p>
                        <p className="text-[11px] text-slate-400">{appt.consultationMode === "in_person" ? "In-Person" : "Online"}</p>
                      </td>
                      <td className="py-3.5 pr-3 font-semibold text-slate-800 dark:text-slate-200">৳{Number(appt.consultationFee ?? doc?.consultationFee ?? 0).toLocaleString("en-US")}</td>
                      <td className="py-3.5 pr-3">
                        <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold capitalize ${pay === "paid" ? "border border-emerald-200/80 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300" : "border border-amber-200/80 bg-amber-500/10 text-amber-800 dark:text-amber-300"}`}>
                          {pay}
                        </span>
                      </td>
                      <td className="py-3.5 pr-3">
                        <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${st === "completed" ? "bg-indigo-50 text-indigo-800" : st === "booked" || st === "in_progress" ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"}`}>
                          {statusLabel}
                        </span>
                      </td>
                      <td className="py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button type="button" title="View booking details" onClick={() => setPreviewAppt(appt)} className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200/80 bg-white/80 text-slate-600 shadow-2xs backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:border-amber-400 hover:bg-amber-50/70 hover:text-[#1e1b4b] hover:shadow-[0_6px_16px_rgba(30,27,75,0.14)] dark:border-slate-700 dark:bg-slate-900/75 dark:text-slate-300 dark:hover:text-amber-300">
                            <Eye className="h-3.5 w-3.5" strokeWidth={2} />
                          </button>
                          {(st === "booked" || st === "in_progress") && (
                            <button type="button" disabled={busyId !== null} onClick={() => void cancelBooking(appt)} className="inline-flex items-center gap-1 rounded-xl border border-rose-200/80 bg-white/80 px-2.5 py-1 text-xs font-semibold text-rose-600 shadow-2xs transition hover:-translate-y-0.5 hover:border-rose-400 hover:bg-rose-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-rose-400">
                              <Ban className="h-3 w-3" /> Cancel
                            </button>
                          )}
                        </div>
                      </td>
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
        ) : <AsyncStateBoundary state="empty" message="No matching system bookings found." />}
      </div>
    {previewAppt && (
        <div onClick={() => setPreviewAppt(null)} className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-xs">
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-md rounded-3xl border border-amber-400/25 bg-white p-6 shadow-2xl dark:bg-[#0D1224]">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-amber-600">Booking Record</p>
                <h3 className="mt-1 text-lg font-bold text-[#1e1b4b] dark:text-white">{userMap[String(previewAppt.patientId)]?.name ?? "CareSync Patient"}</h3>
                <p className="text-xs text-slate-500">{userMap[String(previewAppt.patientId)]?.email ?? "patient@caresync.com"}</p>
              </div>
              <button type="button" onClick={() => setPreviewAppt(null)} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"><X className="h-4 w-4" /></button>
            </div>
            <div className="mt-4 space-y-2 rounded-2xl bg-slate-50 p-4 text-xs dark:bg-slate-900/70">
              <p><span className="font-semibold text-slate-500">Specialist:</span> <span className="font-semibold text-slate-900 dark:text-white">{typeof previewAppt.doctor === "object" && previewAppt.doctor ? `Dr. ${previewAppt.doctor.firstName} ${previewAppt.doctor.lastName}` : "CareSync Specialist"}</span></p>
              <p><span className="font-semibold text-slate-500">Mode &amp; Fee:</span> <span className="font-semibold text-slate-900 dark:text-white">{previewAppt.consultationMode === "in_person" ? "In-Person" : "Online"} · ৳{Number(previewAppt.consultationFee ?? 0).toLocaleString("en-US")}</span></p>
              <p><span className="font-semibold text-slate-500">Payment / Status:</span> <span className="font-semibold uppercase text-slate-900 dark:text-white">{previewAppt.paymentStatus ?? "unpaid"} · {previewAppt.status}</span></p>
              {previewAppt.reason && <p className="pt-1 leading-relaxed text-slate-600 dark:text-slate-300"><span className="font-semibold text-slate-500">Reason:</span> {previewAppt.reason}</p>}
            </div>
            <div className="mt-5 flex justify-end">
              <button type="button" onClick={() => setPreviewAppt(null)} className="rounded-xl bg-[#1e1b4b] px-4 py-2 text-xs font-semibold text-amber-200 hover:bg-[#1e3a8a]">Close</button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
