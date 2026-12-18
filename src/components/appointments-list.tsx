"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import { AsyncStateBoundary } from "@/components/async-state-boundary";
import { useToast } from "@/components/toast-provider";
import {
  apiGet,
  apiPatch,
  formatDateTime,
  populatedDoctor,
  recordId,
  type ApiPage,
  type Appointment,
} from "@/lib/api";
import { getApiErrorMessage } from "@/lib/auth-api";

type ViewFilter = "all" | "booked" | "completed" | "cancelled";

export function AppointmentsList({
  role,
  compact = false,
}: {
  role: "user" | "operator" | "admin";
  compact?: boolean;
}) {
  const { notify } = useToast();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [filter, setFilter] = useState<ViewFilter>("all");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(0);
  const [total, setTotal] = useState(0);
  const [refreshKey, setRefreshKey] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams({ page: String(page), limit: "20" });
    if (filter !== "all") params.set("status", filter);
    apiGet<ApiPage<Appointment>>(`/api/appointments?${params}`)
      .then((result) => {
        if (!active) return;
        setAppointments(result.data);
        setPages(result.pagination.pages);
        setTotal(result.pagination.total);
        setError(null);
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
  }, [filter, page, refreshKey]);

  const updateStatus = async (appointment: Appointment, status: "cancelled" | "completed") => {
    const appointmentId = recordId(appointment);
    setUpdatingId(appointmentId);
    try {
      await apiPatch<Appointment>(`/api/appointments/${encodeURIComponent(appointmentId)}/status`, { status });
      notify(status === "completed" ? "Appointment marked complete." : "Appointment cancelled.", "success");
      setLoading(true);
      setRefreshKey((current) => current + 1);
    } catch (requestError) {
      notify(getApiErrorMessage(requestError), "error");
    } finally {
      setUpdatingId(null);
    }
  };

  const cancelOwnAppointment = async (appointment: Appointment) => {
    const appointmentId = recordId(appointment);
    setUpdatingId(appointmentId);
    try {
      await apiPatch<Appointment>(`/api/appointments/${encodeURIComponent(appointmentId)}/cancel`, {});
      notify("Your appointment has been cancelled.", "success");
      setLoading(true);
      setRefreshKey((current) => current + 1);
    } catch (requestError) {
      notify(getApiErrorMessage(requestError), "error");
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) return <AsyncStateBoundary state="loading" />;
  if (error) return <AsyncStateBoundary state="error" message={error} />;

  return (
    <section>
      {!compact && (
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-teal-800">{role === "user" ? "Your care" : "Care operations"}</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">{role === "user" ? "My appointments" : "Appointment queue"}</h1>
            <p className="mt-2 text-sm leading-6 text-slate-600">{role === "user" ? "Review upcoming and previous visits." : "Review appointments assigned to your doctor profile."}</p>
          </div>
          {role === "user" && <Link className="rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white hover:bg-teal-800" href="/doctors">Find a specialist</Link>}
        </div>
      )}
      <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Filter appointments">
        {(["all", "booked", "completed", "cancelled"] as const).map((value) => (
          <button aria-pressed={filter === value} className={`rounded-full px-4 py-2 text-sm font-medium capitalize ${filter === value ? "bg-teal-800 text-white" : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"}`} key={value} onClick={() => { setPage(1); setFilter(value); setLoading(true); }} type="button">{value === "booked" ? "Upcoming / booked" : value === "all" ? "All visits" : value}</button>
        ))}
      </div>
      <p className="mt-4 text-xs text-slate-500">{total} {total === 1 ? "appointment" : "appointments"}</p>
      {appointments.length ? (
        <ul className="mt-4 space-y-3">
          {appointments.map((appointment) => {
            const doctor = populatedDoctor(appointment.doctor);
            const id = recordId(appointment);
            const isFuture = new Date(appointment.startsAt) > new Date();
            return (
              <li className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm" key={id}>
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-slate-950">{doctor ? `Dr. ${doctor.firstName} ${doctor.lastName}` : role === "user" ? "CareSync specialist" : `Patient ${appointment.patientId}`}</p>
                    {doctor?.specialization && <p className="mt-1 text-sm text-teal-800">{doctor.specialization}</p>}
                    <p className="mt-3 text-sm text-slate-700">{formatDateTime(appointment.startsAt)}</p>
                    <p className="mt-1 text-xs capitalize text-slate-500">Status: {appointment.status}{appointment.status === "booked" && !isFuture ? " · scheduled time has passed" : ""}</p>
                    {appointment.reason && <p className="mt-3 text-sm leading-6 text-slate-600">Visit reason: {appointment.reason}</p>}
                    {appointment.cancellationReason && <p className="mt-2 text-sm text-slate-600">Cancellation note: {appointment.cancellationReason}</p>}
                    {role !== "user" && <p className="mt-2 text-xs text-slate-500">Patient record details are not exposed by the current API.</p>}
                  </div>
                  {appointment.status === "booked" && (
                    <div className="flex flex-wrap gap-2">
                      {role === "user" && isFuture && (
                        <button className="rounded-lg border border-rose-200 px-3 py-2 text-sm font-semibold text-rose-800 hover:bg-rose-50 disabled:opacity-50" disabled={updatingId !== null} onClick={() => void cancelOwnAppointment(appointment)} type="button">{updatingId === id ? "Cancelling…" : "Cancel appointment"}</button>
                      )}
                      {(role === "operator" || role === "admin") && (
                        <>
                          <button className="rounded-lg bg-teal-700 px-3 py-2 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-50" disabled={updatingId !== null || new Date(appointment.endsAt) > new Date()} onClick={() => void updateStatus(appointment, "completed")} type="button">{updatingId === id ? "Updating…" : "Mark complete"}</button>
                          <button className="rounded-lg border border-rose-200 px-3 py-2 text-sm font-semibold text-rose-800 hover:bg-rose-50 disabled:opacity-50" disabled={updatingId !== null} onClick={() => void updateStatus(appointment, "cancelled")} type="button">Cancel</button>
                        </>
                      )}
                    </div>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="mt-4"><AsyncStateBoundary state="empty" message={role === "user" ? "When you book a visit with a verified specialist, it will appear here." : "There are no appointments matching this view."} /></div>
      )}
      {pages > 1 && (
        <nav aria-label="Appointment pages" className="mt-5 flex items-center justify-center gap-3">
          <button className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 disabled:opacity-40" disabled={page <= 1 || loading} onClick={() => { setPage((current) => current - 1); setLoading(true); }} type="button">Previous</button>
          <span className="text-sm text-slate-600">Page {page} of {pages}</span>
          <button className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 disabled:opacity-40" disabled={page >= pages || loading} onClick={() => { setPage((current) => current + 1); setLoading(true); }} type="button">Next</button>
        </nav>
      )}
    </section>
  );
}
