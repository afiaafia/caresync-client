"use client";

import { useEffect, useState } from "react";

import { AsyncStateBoundary } from "@/components/async-state-boundary";
import { PaymentHistory } from "@/components/payment-history";
import { useToast } from "@/components/toast-provider";
import { useAuth } from "@/context/auth-context";
import {
  apiGet,
  apiPatch,
  formatDateTime,
  formatMoney,
  recordId,
  type AdminAnalytics,
  type ApiPage,
} from "@/lib/api";
import { getApiErrorMessage } from "@/lib/auth-api";

interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt: string;
  banned?: boolean;
  image?: string | null;
}

interface SupportTicket {
  id?: string;
  _id?: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: "open" | "in_progress" | "resolved";
  createdAt: string;
}

export function SupportInbox() {
  const { notify } = useToast();
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let active = true;
    apiGet<ApiPage<SupportTicket>>("/api/support/tickets?limit=50")
      .then((result) => {
        if (!active) return;
        setTickets(result.data);
        setError(null);
      })
      .catch((requestError: unknown) => {
        if (active) setError(getApiErrorMessage(requestError));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [refreshKey]);

  const updateStatus = async (ticket: SupportTicket, status: SupportTicket["status"]) => {
    const id = recordId(ticket);
    setBusyId(id);
    try {
      await apiPatch(`/api/support/tickets/${encodeURIComponent(id)}`, { status });
      notify("Support request updated.", "success");
      setLoading(true);
      setRefreshKey((current) => current + 1);
    } catch (requestError) {
      notify(getApiErrorMessage(requestError), "error");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7" id="users">
      <div className="flex items-end justify-between gap-3">
        <div><p className="text-xs font-bold uppercase tracking-[0.15em] text-indigo-800">CareSync support</p><h2 className="mt-2 text-xl font-semibold text-slate-950">Support inbox</h2></div>
        <button className="text-sm font-semibold text-indigo-800 hover:underline" onClick={() => { setLoading(true); setRefreshKey((current) => current + 1); }} type="button">Refresh</button>
      </div>
      <div className="mt-5">
        {loading ? <AsyncStateBoundary state="loading" /> : error ? <AsyncStateBoundary state="error" message={error} /> : tickets.length ? (
          <ul className="space-y-3">
            {tickets.map((ticket) => {
              const id = recordId(ticket);
              return (
                <li className="rounded-xl border border-slate-200 p-4" key={id}>
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-slate-500">{formatDateTime(ticket.createdAt)} · {ticket.name} · <a className="text-teal-800 underline" href={`mailto:${ticket.email}`}>{ticket.email}</a></p>
                      <h3 className="mt-2 font-semibold text-slate-950">{ticket.subject}</h3>
                      <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-700">{ticket.message}</p>
                    </div>
                    <label className="text-xs font-semibold text-slate-600">Status
                      <select aria-label={`Update support request status for ${ticket.subject}`} className="field-control mt-1 py-2 text-sm" disabled={busyId !== null} onChange={(event) => {
                        const nextStatus = event.target.value;
                        if (nextStatus === "open" || nextStatus === "in_progress" || nextStatus === "resolved") {
                          void updateStatus(ticket, nextStatus);
                        }
                      }} value={ticket.status}>
                        <option value="open">Open</option>
                        <option value="in_progress">In progress</option>
                        <option value="resolved">Resolved</option>
                      </select>
                    </label>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : <AsyncStateBoundary state="empty" message="No support requests have been submitted." />}
      </div>
    </section>
  );
}

export function AdminAnalyticsPanel() {
  const [data, setData] = useState<AdminAnalytics | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiGet<AdminAnalytics>("/api/analytics/admin")
      .then((result) => { if (active) setData(result); })
      .catch((requestError: unknown) => { if (active) setError(getApiErrorMessage(requestError)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  if (loading) return <section className="rounded-2xl border border-slate-200 bg-white p-6"><AsyncStateBoundary state="loading" /></section>;
  if (error) return <section className="rounded-2xl border border-slate-200 bg-white p-6"><AsyncStateBoundary state="error" message={error} /></section>;
  if (!data) return null;
  const paidRevenue = data.transactions.filter((item) => item.status === "paid").reduce((total, item) => total + item.amount, 0);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
      <p className="text-xs font-bold uppercase tracking-[0.15em] text-indigo-800">Platform overview</p>
      <h2 className="mt-2 text-xl font-semibold text-slate-950">Live administration analytics</h2>
      <dl className="mt-5 grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl bg-indigo-50/80 p-4"><dt className="text-xs font-semibold uppercase tracking-wide text-indigo-900">Appointments this month</dt><dd className="mt-2 text-2xl font-semibold text-slate-950">{data.monthlyAppointmentVolume}</dd></div>
        <div className="rounded-xl bg-teal-50/80 p-4"><dt className="text-xs font-semibold uppercase tracking-wide text-teal-900">Confirmed revenue</dt><dd className="mt-2 text-2xl font-semibold text-slate-950">{formatMoney(paidRevenue)} BDT</dd></div>
        <div className="rounded-xl bg-sky-50/80 p-4"><dt className="text-xs font-semibold uppercase tracking-wide text-sky-900">Registered accounts</dt><dd className="mt-2 text-2xl font-semibold text-slate-950">{data.usersByRole.reduce((total, item) => total + item.count, 0)}</dd><p className="mt-1 text-xs text-slate-600">{data.usersByRole.map((item) => `${item.role}: ${item.count}`).join(" · ")}</p></div>
      </dl>
      <div className="mt-6 overflow-x-auto">
        <h3 className="mb-2 font-semibold text-slate-900">Doctor performance</h3>
        <table className="w-full min-w-[560px] text-left text-sm"><thead><tr className="border-b border-slate-200 text-xs uppercase text-slate-500"><th className="py-3 pr-3">Doctor</th><th className="py-3 pr-3">Appointments</th><th className="py-3 pr-3">Month</th><th className="py-3 pr-3">Paid revenue</th><th className="py-3">Rating</th></tr></thead><tbody>{data.doctors.map((item) => <tr className="border-b border-slate-100 last:border-0" key={item.doctorId}><td className="py-3 pr-3"><p className="font-medium">{item.doctorName?.trim() || "CareSync doctor"}</p><p className="font-mono text-xs text-slate-500">{item.doctorId}</p></td><td className="py-3 pr-3">{item.totalAppointments}</td><td className="py-3 pr-3">{item.monthlyAppointmentVolume}</td><td className="py-3 pr-3">{formatMoney(item.totalRevenue)} BDT</td><td className="py-3">{item.ratedAppointments ? `${item.averagePatientRating.toFixed(1)} / 5` : "No ratings"}</td></tr>)}</tbody></table>
        {!data.doctors.length && <AsyncStateBoundary state="empty" message="No doctor appointment analytics are available yet." />}
      </div>
      <div className="mt-6">
        <h3 className="font-semibold text-slate-900">Top specialties by appointment volume</h3>
        {data.topSpecialties?.length ? <ol className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{data.topSpecialties.map((item, index) => <li className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 p-4" key={item.specialty}><span className="text-sm font-medium text-slate-800">{index + 1}. {item.specialty}</span><span className="text-sm font-semibold text-teal-900">{item.appointmentCount} visits</span></li>)}</ol> : <AsyncStateBoundary state="empty" message="Specialty trends will appear after appointments are recorded." />}
      </div>
      <div className="mt-5 flex flex-wrap gap-2">{data.transactions.map((item) => <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700" key={item.status}>{item.status.replaceAll("_", " ")} · {item.count} · {formatMoney(item.amount)} BDT</span>)}</div>
    </section>
  );
}

export function UserRoleManagement() {
  const { user: currentUser } = useAuth();
  const { notify } = useToast();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [query, setQuery] = useState("");
  const [submittedQuery, setSubmittedQuery] = useState("");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams({ page: String(page), limit: "20" });
    if (submittedQuery.trim()) params.set("search", submittedQuery.trim());
    apiGet<ApiPage<AdminUser>>(`/api/admin/users?${params}`)
      .then((result) => {
        if (!active) return;
        setUsers(result.data);
        setPages(result.pagination.pages);
        setError(null);
      })
      .catch((requestError: unknown) => {
        if (active) setError(getApiErrorMessage(requestError));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [page, refreshKey, submittedQuery]);

  const updateRole = async (target: AdminUser, role: string) => {
    const id = recordId(target);
    setBusyId(id);
    setLoading(true);
    try {
      await apiPatch(`/api/admin/users/${encodeURIComponent(id)}/role`, { role });
      notify("User role updated.", "success");
      setLoading(true);
      setRefreshKey((current) => current + 1);
    } catch (requestError) {
      notify(getApiErrorMessage(requestError), "error");
    } finally {
      setBusyId(null);
    }
  };

  const updateSuspension = async (target: AdminUser) => {
    const id = recordId(target);
    const suspended = !target.banned;
    setBusyId(id);
    try {
      await apiPatch(`/api/admin/users/${encodeURIComponent(id)}/suspension`, {
        suspended,
      });
      notify(suspended ? "Account suspended." : "Account reactivated.", "success");
      setLoading(true);
      setRefreshKey((current) => current + 1);
    } catch (requestError) {
      notify(getApiErrorMessage(requestError), "error");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
      <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-[0.15em] text-indigo-800">Access control</p><h2 className="mt-2 text-xl font-semibold text-slate-950">User and role management</h2></div><form className="flex gap-2" onSubmit={(event) => { event.preventDefault(); setLoading(true); setPage(1); setSubmittedQuery(query); setRefreshKey((current) => current + 1); }}><label className="sr-only" htmlFor="admin-user-search">Search users by email</label><input className="field-control mt-0 min-w-48" id="admin-user-search" onChange={(event) => setQuery(event.target.value)} placeholder="Search email" value={query} /><button className="rounded-lg border border-slate-300 px-3 text-sm font-semibold text-slate-700 hover:bg-slate-50" type="submit">Search</button></form></div>
      <div className="mt-5">{loading ? <AsyncStateBoundary state="loading" /> : error ? <AsyncStateBoundary state="error" message={error} /> : users.length ? <div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left text-sm"><thead><tr className="border-b border-slate-200 text-xs uppercase text-slate-500"><th className="py-3 pr-3">Avatar</th><th className="py-3 pr-3">Name</th><th className="py-3 pr-3">Role</th><th className="py-3 pr-3">Status</th><th className="py-3 pr-3">Created</th><th className="py-3 pr-3">Update role</th><th className="py-3">Access</th></tr></thead><tbody>{users.map((target) => <tr className="border-b border-slate-100 last:border-0" key={target.id}><td className="py-3 pl-2 pr-3">{target.image ? <img alt={target.name} className="size-10 rounded-full object-cover ring-2 ring-amber-400/60 ring-offset-2 ring-offset-white shadow-[0_4px_14px_rgba(30,27,75,0.18)] transition-all duration-300 hover:scale-110 hover:ring-[#1e1b4b] dark:ring-amber-400/50 dark:ring-offset-slate-900" referrerPolicy="no-referrer" src={target.image} /> : <span className="flex size-10 items-center justify-center rounded-full bg-gradient-to-br from-[#1e1b4b] to-[#2e2a6e] text-xs font-bold text-amber-200 ring-2 ring-amber-400/60 ring-offset-2 ring-offset-white shadow-[0_4px_14px_rgba(30,27,75,0.18)] transition-all duration-300 hover:scale-110 dark:ring-offset-slate-900">{(target.name?.[0] || "U").toUpperCase()}</span>}</td><td className="py-3 pr-3"><p className="font-medium text-slate-900">{target.name}</p><p className="text-xs text-slate-500">{target.email}</p></td><td className="py-3 pr-3 capitalize">{target.role}</td><td className="py-3 pr-3"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${target.banned ? "bg-rose-100 text-rose-800" : "bg-emerald-100 text-emerald-800"}`}>{target.banned ? "Suspended" : "Active"}</span></td><td className="py-3 pr-3">{new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(new Date(target.createdAt))}</td><td className="py-3 pr-3"><select aria-label={`Change role for ${target.email}`} className="field-control mt-0 min-w-32 py-2" disabled={busyId !== null || target.id === currentUser?.id || target.banned} onChange={(event) => void updateRole(target, event.target.value)} value={target.role}><option value="user">Patient</option><option value="operator">Doctor/operator</option><option value="admin">Administrator</option></select></td><td className="py-3"><button className={`rounded-lg px-3 py-2 text-xs font-semibold ${target.banned ? "border border-emerald-200 text-emerald-800 hover:bg-emerald-50" : "border border-rose-200 text-rose-800 hover:bg-rose-50"}`} disabled={busyId !== null || target.id === currentUser?.id} onClick={() => void updateSuspension(target)} type="button">{busyId === target.id ? "Updating…" : target.banned ? "Reactivate" : "Suspend"}</button></td></tr>)}</tbody></table></div> : <AsyncStateBoundary state="empty" message="No matching accounts were found." />}</div>
      {pages > 1 && <div className="mt-4 flex items-center justify-center gap-3"><button className="rounded-lg border border-slate-300 px-3 py-2 text-sm disabled:opacity-40" disabled={page <= 1} onClick={() => { setLoading(true); setPage((value) => value - 1); }} type="button">Previous</button><span className="text-sm text-slate-600">Page {page} of {pages}</span><button className="rounded-lg border border-slate-300 px-3 py-2 text-sm disabled:opacity-40" disabled={page >= pages} onClick={() => { setLoading(true); setPage((value) => value + 1); }} type="button">Next</button></div>}
    </section>
  );
}

export function AdminTools() {
  return (
    <div className="space-y-6">
      <AdminAnalyticsPanel />
      <UserRoleManagement />
      <SupportInbox />
      <PaymentHistory />
    </div>
  );
}
