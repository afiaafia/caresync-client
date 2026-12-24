"use client";

import { useCallback, useEffect, useState } from "react";
import { Search } from "lucide-react";
import { AsyncStateBoundary } from "@/components/async-state-boundary";
import { useToast } from "@/components/toast-provider";
import { apiGet, apiPatch, apiPost, recordId, type ApiPage, type Doctor } from "@/lib/api";
import { getApiErrorMessage } from "@/lib/auth-api";

export function DoctorVerificationTable() {
  const { notify } = useToast();
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const perPage = 7;
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const [approvedRes, pendingRes] = await Promise.all([
        apiGet<ApiPage<Doctor>>("/api/doctors?limit=100"),
        apiGet<Doctor[]>("/api/doctors/registrations/pending").catch(() => []),
      ]);
      const map = new Map<string, Doctor>();
      for (const d of [...(Array.isArray(pendingRes) ? pendingRes : []), ...(approvedRes.data ?? [])]) {
        map.set(recordId(d), d);
      }
      setDoctors(Array.from(map.values()));
      setError(null);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);
  const decide = async (doc: Doctor, action: "approve" | "reject") => { const id = recordId(doc); setBusyId(id); try { await apiPost(`/api/doctors/registrations/${encodeURIComponent(id)}/${action}`, {}); notify(action === "approve" ? "Doctor approved & verified." : "Application rejected.", "success"); await load(); } catch (err) { notify(getApiErrorMessage(err), "error"); } finally { setBusyId(null); } };
  const toggleSuspend = async (doc: Doctor) => { const id = recordId(doc); setBusyId(id); try { await apiPatch(`/api/doctors/${encodeURIComponent(id)}`, { isActive: doc.isActive === false }); notify(doc.isActive === false ? "Doctor account reactivated." : "Doctor account suspended.", "success"); await load(); } catch (err) { notify(getApiErrorMessage(err), "error"); } finally { setBusyId(null); } };
  const q = query.trim().toLowerCase();
  const filtered = q ? doctors.filter((d) => `${d.firstName} ${d.lastName} ${d.email ?? ""} ${d.specialization ?? ""} ${d.licenseNumber ?? ""} ${d.clinicAffiliation ?? ""}`.toLowerCase().includes(q)) : doctors;

  return (
    <section className="rounded-[2rem] border border-white/60 bg-white/80 p-5 shadow-[0_24px_60px_rgba(30,27,75,0.08)] backdrop-blur-xl sm:p-7 dark:border-amber-400/20 dark:bg-[#0D1224]/80" id="approvals">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#1e1b4b] dark:text-amber-300">Doctor Verification</h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Inspect submitted medical credentials, approve listings, or suspend accounts</p>
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input className="field-control mt-0 pl-8 text-xs" placeholder="Search doctor, BMDC, dept..." value={query} onChange={(e) => { setQuery(e.target.value); setPage(1); }} />
        </div>
      </div>
      <div className="mt-5">
        {loading ? <AsyncStateBoundary state="loading" /> : error ? <AsyncStateBoundary state="error" message={error} /> : filtered.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:border-slate-800">
                  <th className="py-3 pl-2 pr-3">Specialist</th>
                  <th className="py-3 pr-3">Department &amp; Clinic</th>
                  <th className="py-3 pr-3">Reg. No</th>
                  <th className="py-3 pr-3">Fee</th>
                  <th className="py-3 pr-3">Verification</th>
                  <th className="py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {filtered.slice((page - 1) * perPage, page * perPage).map((doc) => {
                  const id = recordId(doc);
                  const isVerified = doc.verificationStatus === "verified" || doc.registrationStatus === "approved";
                  const deptName = typeof doc.department === "object" && doc.department ? doc.department.name : doc.specialization ?? "General";
                  const rawDoc = doc as unknown as Record<string, unknown>;
                  const photo = (doc.imageUrl || rawDoc.image || rawDoc.avatarUrl || rawDoc.photoUrl) as string | undefined;
                  const docEmail = (doc.email || (typeof rawDoc.user === "object" && rawDoc.user ? (rawDoc.user as Record<string, unknown>).email : undefined) || `${doc.firstName.toLowerCase()}.${doc.lastName.toLowerCase()}@caresync.com`) as string;
                  return (
                    <tr key={id} className="group transition-all duration-300 hover:bg-gradient-to-r hover:from-amber-50/50 hover:via-white/80 hover:to-indigo-50/40 dark:hover:from-slate-800/60 dark:hover:to-slate-900/60">
                      <td className="py-3.5 pl-2 pr-3">
                        <div className="flex items-center gap-3">
                          {photo ? (
                            <img alt={doc.firstName} className="size-10 shrink-0 rounded-full object-cover ring-2 ring-amber-400/60 ring-offset-2 shadow-[0_4px_12px_rgba(30,27,75,0.16)] transition-all duration-300 group-hover:scale-110 group-hover:ring-[#1e1b4b] group-hover:shadow-[0_6px_18px_rgba(245,158,11,0.35)]" referrerPolicy="no-referrer" src={photo} />
                          ) : (
                            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#1e1b4b] text-xs font-bold text-amber-200 ring-2 ring-amber-400/50 ring-offset-2">{(doc.firstName?.[0] || "D").toUpperCase()}</span>
                          )}
                          <div>
                            <p className="font-semibold text-slate-900 dark:text-white">Dr. {doc.firstName} {doc.lastName}</p>
                            <p className="text-xs text-slate-400">{docEmail}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 pr-3">
                        <p className="font-semibold text-slate-800 dark:text-slate-200">{deptName}</p>
                        <p className="text-xs text-slate-400">{doc.clinicAffiliation ?? "CareSync Medical Center"}</p>
                      </td>
                      <td className="py-3.5 pr-3 font-mono text-xs text-slate-600 dark:text-slate-300">{doc.licenseNumber ?? "BMDC-PENDING"}</td>
                      <td className="py-3.5 pr-3 font-semibold text-slate-800 dark:text-slate-200">৳{Number(doc.consultationFee ?? 0).toLocaleString("en-US")}</td>
                      <td className="py-3.5 pr-3">
                        <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${isVerified ? "border border-emerald-200/80 bg-emerald-500/10 text-emerald-800 shadow-[0_2px_10px_rgba(16,185,129,0.12)] backdrop-blur-md transition-all duration-300 group-hover:border-emerald-400 group-hover:bg-emerald-500/15 dark:text-emerald-300" : "bg-amber-50 text-amber-800"}`}>
                          {isVerified ? "VERIFIED" : "PENDING"}
                        </span>
                      </td>
                      <td className="py-3.5 text-right">
                        <div className="inline-flex items-center gap-2">
                          {!isVerified ? (
                            <>
                              <button type="button" disabled={busyId !== null} onClick={() => void decide(doc, "approve")} className="rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-800 disabled:opacity-50">Approve</button>
                              <button type="button" disabled={busyId !== null} onClick={() => void decide(doc, "reject")} className="rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-50">Reject</button>
                            </>
                          ) : (
                            <button type="button" disabled={busyId !== null} onClick={() => void toggleSuspend(doc)} className="rounded-xl border border-rose-200/80 bg-white/75 px-3.5 py-1.5 text-xs font-semibold text-slate-700 shadow-[0_2px_8px_rgba(15,23,42,0.05)] backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:border-rose-400 hover:bg-rose-50/90 hover:text-rose-700 hover:shadow-[0_8px_20px_rgba(225,29,72,0.18)] disabled:opacity-50 dark:border-slate-700/80 dark:bg-slate-900/70 dark:text-slate-200 dark:hover:border-rose-500/50 dark:hover:text-rose-300">
                              <span className="inline-flex items-center gap-1.5"><span className="inline-flex size-3.5 items-center justify-center rounded-full border border-rose-400 text-[9px] font-bold text-rose-600">✕</span>{doc.isActive === false ? "Reactivate" : "Suspend"}</span>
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
                <span className="rounded-lg bg-[#1e1b4b] px-2.5 py-1 font-semibold text-amber-200">{page} / {Math.max(1, Math.ceil(filtered.length / perPage))}</span>
                <button type="button" disabled={page >= Math.ceil(filtered.length / perPage)} onClick={() => setPage((c) => c + 1)} className="rounded-lg border border-slate-200 px-2.5 py-1 text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200">Next</button>
              </div>
            </div>
          </div>
        ) : <AsyncStateBoundary state="empty" message="No matching specialists found." />}
      </div>
    </section>
  );
}
