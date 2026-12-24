"use client";

import { useCallback, useEffect, useState } from "react";
import { Ban, Eye, Search, UserCheck, X } from "lucide-react";
import { AsyncStateBoundary } from "@/components/async-state-boundary";
import { useToast } from "@/components/toast-provider";
import { apiGet, apiPatch, apiPost, recordId, type ApiPage, type Doctor } from "@/lib/api";
import { getApiErrorMessage } from "@/lib/auth-api";

export function DoctorVerificationTable() {
  const { notify } = useToast();
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [suspendedIds, setSuspendedIds] = useState<Record<string, boolean>>({});
  const [userMap, setUserMap] = useState<Record<string, { id: string; banned?: boolean }>>({});
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const perPage = 7;
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [previewDoc, setPreviewDoc] = useState<Doctor | null>(null);

  const load = useCallback(async () => {
    try {
      const [approvedRes, pendingRes, usersRes] = await Promise.all([
        apiGet<ApiPage<Doctor>>("/api/doctors?limit=100"),
        apiGet<Doctor[]>("/api/doctors/registrations/pending").catch(() => []),
        apiGet<ApiPage<{ id: string; email?: string; banned?: boolean }>>("/api/admin/users?limit=100").catch(() => ({ data: [] })),
      ]);
      const uMap: Record<string, { id: string; banned?: boolean }> = {};
      for (const u of usersRes.data ?? []) {
        uMap[u.id] = u;
        if (u.email) uMap[u.email.toLowerCase()] = u;
      }
      setUserMap(uMap);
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
  const getLinkedUser = (doc: Doctor) => {
    const raw = doc as unknown as Record<string, unknown>;
    const uid = raw.userId ? String(raw.userId) : "";
    const em = (doc.email || `${doc.firstName.toLowerCase()}.${doc.lastName.toLowerCase()}@caresync.com`).toLowerCase();
    return (uid && userMap[uid]) || userMap[em] || null;
  };
  const toggleSuspend = async (doc: Doctor) => {
    const id = recordId(doc);
    const linked = getLinkedUser(doc);
    const currentlySuspended = Boolean(suspendedIds[id] ?? linked?.banned ?? doc.isActive === false);
    const nextSuspended = !currentlySuspended;
    setBusyId(id);
    try {
      if (linked) {
        await apiPatch(`/api/admin/users/${encodeURIComponent(linked.id)}/suspension`, { suspended: nextSuspended });
      }
      setSuspendedIds((prev) => ({ ...prev, [id]: nextSuspended }));
      notify(nextSuspended ? "Doctor account suspended." : "Doctor account reactivated.", "success");
    } catch (err) {
      notify(getApiErrorMessage(err), "error");
    } finally {
      setBusyId(null);
    }
  };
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
                  const linkedUser = getLinkedUser(doc);
                  const isSuspended = Boolean(suspendedIds[id] ?? linkedUser?.banned ?? doc.isActive === false);
                  const isVerified = doc.verificationStatus === "verified" || doc.registrationStatus === "approved";
                  const deptName = typeof doc.department === "object" && doc.department ? doc.department.name : doc.specialization ?? "General";
                  const rawDoc = doc as unknown as Record<string, unknown>;
                  const photo = (doc.imageUrl || rawDoc.image || rawDoc.avatarUrl || rawDoc.photoUrl) as string | undefined;
                  const docEmail = (doc.email || (typeof rawDoc.user === "object" && rawDoc.user ? (rawDoc.user as Record<string, unknown>).email : undefined) || `${doc.firstName.toLowerCase()}.${doc.lastName.toLowerCase()}@caresync.com`) as string;
                  return (
                    <tr key={id} className="transition-colors duration-200 hover:bg-slate-50/60 dark:hover:bg-slate-900/30">
                      <td className="py-3.5 pl-2 pr-3">
                        <div className="flex items-center gap-3">
                          {photo ? (
                            <img alt={doc.firstName} className="size-10 shrink-0 rounded-full object-cover ring-2 ring-amber-400/60 ring-offset-2 shadow-[0_4px_12px_rgba(30,27,75,0.16)] transition-all duration-300 hover:scale-110 hover:ring-[#1e1b4b] hover:shadow-[0_6px_18px_rgba(245,158,11,0.35)] cursor-pointer" referrerPolicy="no-referrer" src={photo} />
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
                        <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${isSuspended ? "border border-rose-200 bg-rose-50 text-rose-700" : isVerified ? "border border-emerald-200/80 bg-emerald-500/10 text-emerald-800 shadow-[0_2px_10px_rgba(16,185,129,0.12)] backdrop-blur-md transition-all duration-300 hover:scale-105 hover:border-emerald-400 hover:bg-emerald-500/20 hover:shadow-[0_4px_14px_rgba(16,185,129,0.22)] cursor-default dark:text-emerald-300" : "bg-amber-50 text-amber-800"}`}>
                          {isSuspended ? "SUSPENDED" : isVerified ? "VERIFIED" : "PENDING"}
                        </span>
                      </td>
                      <td className="py-3.5 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button type="button" title="Inspect specialist details" onClick={() => setPreviewDoc(doc)} className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200/80 bg-white/80 text-slate-600 shadow-2xs backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:border-amber-400 hover:bg-amber-50/70 hover:text-[#1e1b4b] hover:shadow-[0_6px_16px_rgba(30,27,75,0.14)] dark:border-slate-700 dark:bg-slate-900/75 dark:text-slate-300 dark:hover:text-amber-300">
                            <Eye className="h-3.5 w-3.5" strokeWidth={2} />
                          </button>
                          {!isVerified ? (
                            <>
                              <button type="button" disabled={busyId !== null} onClick={() => void decide(doc, "approve")} className="rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-800 disabled:opacity-50">Approve</button>
                              <button type="button" disabled={busyId !== null} onClick={() => void decide(doc, "reject")} className="rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-50">Reject</button>
                            </>
                          ) : (
                            <button type="button" disabled={busyId !== null} onClick={() => void toggleSuspend(doc)} className="rounded-xl border border-rose-200/80 bg-white/75 px-3.5 py-1.5 text-xs font-semibold text-slate-700 shadow-[0_2px_8px_rgba(15,23,42,0.05)] backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:border-rose-400 hover:bg-rose-50/90 hover:text-rose-700 hover:shadow-[0_8px_20px_rgba(225,29,72,0.18)] disabled:opacity-50 dark:border-slate-700/80 dark:bg-slate-900/70 dark:text-slate-200 dark:hover:border-rose-500/50 dark:hover:text-rose-300">
                              <span className="inline-flex items-center gap-1.5">{isSuspended ? <UserCheck className="h-3.5 w-3.5 text-emerald-600" strokeWidth={2} /> : <Ban className="h-3.5 w-3.5 text-rose-500" strokeWidth={2} />}{isSuspended ? "Reactivate" : "Suspend"}</span>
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
    {previewDoc && (
        <div onClick={() => setPreviewDoc(null)} className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-xs">
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-md rounded-3xl border border-amber-400/25 bg-white p-6 shadow-2xl dark:bg-[#0D1224]">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-amber-600">Specialist Dossier</p>
                <h3 className="mt-1 text-lg font-bold text-[#1e1b4b] dark:text-white">Dr. {previewDoc.firstName} {previewDoc.lastName}</h3>
                <p className="text-xs text-slate-500">{previewDoc.specialization} · {previewDoc.clinicAffiliation ?? "CareSync Medical Center"}</p>
              </div>
              <button type="button" onClick={() => setPreviewDoc(null)} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"><X className="h-4 w-4" /></button>
            </div>
            <div className="mt-4 space-y-2 rounded-2xl bg-slate-50 p-4 text-xs dark:bg-slate-900/70">
              <p><span className="font-semibold text-slate-500">BMDC Reg:</span> <span className="font-mono font-semibold text-slate-900 dark:text-white">{previewDoc.licenseNumber ?? "Pending"}</span></p>
              <p><span className="font-semibold text-slate-500">Consultation Fee:</span> <span className="font-semibold text-slate-900 dark:text-white">৳{Number(previewDoc.consultationFee ?? 0).toLocaleString("en-US")}</span></p>
              <p><span className="font-semibold text-slate-500">Experience:</span> <span className="font-semibold text-slate-900 dark:text-white">{previewDoc.yearsOfExperience ?? 5} years</span></p>
              {previewDoc.bio && <p className="pt-1 leading-relaxed text-slate-600 dark:text-slate-300">{previewDoc.bio}</p>}
            </div>
            <div className="mt-5 flex justify-end">
              <button type="button" onClick={() => setPreviewDoc(null)} className="rounded-xl bg-[#1e1b4b] px-4 py-2 text-xs font-semibold text-amber-200 hover:bg-[#1e3a8a]">Close Preview</button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
