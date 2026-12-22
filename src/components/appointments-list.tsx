"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CalendarDays, Search } from "lucide-react";

import { AsyncStateBoundary } from "@/components/async-state-boundary";
import { useToast } from "@/components/toast-provider";
import {
  apiGet,
  apiPatch,
  apiPost,
  formatDateTime,
  populatedDoctor,
  recordId,
  type ApiPage,
  type Appointment,
  type PaymentTransaction,
} from "@/lib/api";
import { getApiErrorMessage } from "@/lib/auth-api";

type ViewFilter = "all" | "booked" | "in_progress" | "completed" | "cancelled";

export function AppointmentsList({
  role,
  compact = false,
}: {
  role: "user" | "operator" | "admin";
  compact?: boolean;
}) {
  const { notify } = useToast();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [search, setSearch] = useState("");
  const [receiptIds, setReceiptIds] = useState<Record<string, string>>({});
  const [filter, setFilter] = useState<ViewFilter>("all");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(0);
  const [total, setTotal] = useState(0);
  const [refreshKey, setRefreshKey] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [ratingId, setRatingId] = useState<string | null>(null);
  const [ratings, setRatings] = useState<Record<string, string>>({});
  const [reviews, setReviews] = useState<Record<string, string>>({});
  const [publishReviews, setPublishReviews] = useState<Record<string, boolean>>({});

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

  useEffect(() => {
    if (role !== "user") return undefined;
    let active = true;
    apiGet<ApiPage<PaymentTransaction>>("/api/payments?page=1&limit=100")
      .then((result) => {
        if (!active) return;
        const ids: Record<string, string> = {};
        result.data.forEach((payment) => {
          if (payment.status !== "paid") return;
          const appointmentId = typeof payment.appointmentId === "string"
            ? payment.appointmentId
            : recordId(payment.appointmentId);
          if (appointmentId) ids[appointmentId] = recordId(payment);
        });
        setReceiptIds(ids);
      })
      .catch(() => {
        if (active) setReceiptIds({});
      });
    return () => { active = false; };
  }, [role, refreshKey]);

  const updateStatus = async (appointment: Appointment, status: "cancelled" | "in_progress" | "completed") => {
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

  const submitRating = async (appointment: Appointment, rating: number) => {
    const appointmentId = recordId(appointment);
    setRatingId(appointmentId);
    try {
      await apiPost(`/api/appointments/${encodeURIComponent(appointmentId)}/rating`, {
        rating,
        review: reviews[appointmentId] ?? "",
        publishReview: publishReviews[appointmentId] ?? false,
      });
      notify("Thank you for rating your visit.", "success");
      setLoading(true);
      setRefreshKey((current) => current + 1);
    } catch (requestError) {
      notify(getApiErrorMessage(requestError), "error");
    } finally {
      setRatingId(null);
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
        {(["all", "booked", "in_progress", "completed", "cancelled"] as const).map((value) => (
          <button
            aria-pressed={filter === value}
            className={`rounded-full px-4 py-1 text-xs font-medium transition-all duration-300 ${filter === value ? "bg-gradient-to-r from-[#1e1b4b] to-[#1e3a8a] text-white shadow-[0_8px_20px_rgba(30,58,138,0.22)]" : "border border-slate-200 bg-white text-slate-600 hover:border-amber-300/70 hover:bg-amber-50/50 hover:shadow-[0_6px_18px_rgba(245,158,11,0.12)]"}`}
            key={value}
            onClick={() => { setPage(1); setFilter(value); setLoading(true); }}
            type="button"
          >
            {value === "booked" ? "Upcoming / Booked" : value === "in_progress" ? "In Progress" : value === "all" ? "All Visits" : value === "completed" ? "Completed" : "Cancelled"}
          </button>
        ))}
      </div>
      <p className="mt-4 text-xs text-slate-500">{total} {total === 1 ? "appointment" : "appointments"}</p>
      {!compact && (
        <div className="mt-5">
          <label className="sr-only" htmlFor="appointment-search">Search appointments</label>
          <input
            id="appointment-search"
            className="field-control mt-0 min-h-11"
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search specialist or status…"
            type="search"
            value={search}
          />
        </div>
      )}
      {appointments.filter((appointment) => {
        const doctor = populatedDoctor(appointment.doctor);
        const haystack = [
          doctor ? `Dr. ${doctor.firstName} ${doctor.lastName}` : "",
          doctor?.specialization ?? "",
          appointment.status,
          appointment.paymentStatus ?? "unpaid",
        ].join(" ").toLowerCase();
        return haystack.includes(search.trim().toLowerCase());
      }).length ? (
        <ul className="mt-3 space-y-2">
          {appointments.filter((appointment) => {
            const doctor = populatedDoctor(appointment.doctor);
            const haystack = [
              doctor ? `Dr. ${doctor.firstName} ${doctor.lastName}` : "",
              doctor?.specialization ?? "",
              appointment.status,
              appointment.paymentStatus ?? "unpaid",
            ].join(" ").toLowerCase();
            return haystack.includes(search.trim().toLowerCase());
          }).map((appointment) => {
            const doctor = populatedDoctor(appointment.doctor);
            const id = recordId(appointment);
            const isFuture = new Date(appointment.startsAt) > new Date();
            return (
              <li className="rounded-xl border border-slate-200 bg-slate-50/90 px-3.5 py-2 dark:border-slate-800 dark:bg-slate-900/70" key={id}>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                    <span className="text-sm font-semibold text-slate-950 dark:text-white">{doctor ? `Dr. ${doctor.firstName} ${doctor.lastName}` : role === "user" ? "CareSync specialist" : `Patient ${appointment.patientId}`}</span>
                    {doctor?.specialization && <span className="rounded-md bg-teal-50 px-2 py-0.5 font-medium text-teal-800">{doctor.specialization}</span>}
                    <span className="text-slate-600">· {formatDateTime(appointment.startsAt)}</span>
                    <span className="text-slate-500">· {appointment.consultationMode === "online" ? "Online" : "In-person"} · {appointment.consultationFee === undefined ? "" : `৳${appointment.consultationFee}`}</span>
                    {role === "user" && <span className={`rounded-full px-2 py-0.5 font-semibold ${appointment.paymentStatus === "paid" ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-900"}`}>{appointment.paymentStatus === "paid" ? "Paid" : "Unpaid"}</span>}
                    <span className="rounded-full bg-slate-200/80 px-2 py-0.5 font-semibold capitalize text-slate-700">{appointment.status === "booked" && appointment.paymentStatus === "paid" ? "confirmed" : appointment.status}</span>
                    {appointment.reason && <span className="text-slate-500">({appointment.reason})</span>}
                    {role !== "user" && <Link className="font-semibold text-teal-800 hover:underline" href={`/medical-records?patientId=${encodeURIComponent(appointment.patientId)}`}>View authorized patient history →</Link>}
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {role === "user" && appointment.status === "booked" && isFuture && appointment.paymentStatus !== "pending" && appointment.paymentStatus !== "paid" && <Link className="rounded-lg bg-teal-800 px-2.5 py-1 text-xs font-semibold text-white hover:bg-teal-900" href={`/payments/${encodeURIComponent(id)}`}>Pay online</Link>}
                    {role === "user" && appointment.paymentStatus === "paid" && receiptIds[id] && <Link className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50" href={`/payments/receipt/${encodeURIComponent(receiptIds[id])}`}>Receipt</Link>}
                    {(appointment.status === "booked" || appointment.status === "in_progress") && appointment.paymentStatus !== "paid" && <button className="rounded-lg border border-rose-200 px-2.5 py-1 text-xs font-semibold text-rose-800 hover:bg-rose-50 disabled:opacity-50" disabled={updatingId !== null} onClick={() => void (role === "user" ? cancelOwnAppointment(appointment) : updateStatus(appointment, "cancelled"))} type="button">{updatingId === id ? "Cancelling…" : "Cancel"}</button>}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="mt-5 rounded-[1.5rem] border border-dashed border-amber-300/50 bg-gradient-to-br from-[#1e1b4b]/[0.03] to-amber-50/70 px-5 py-8 text-center">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl border border-amber-300/50 bg-white text-[#1e3a8a] shadow-sm"><CalendarDays className="h-5 w-5" /></span>
          <p className="mt-4 text-sm font-semibold text-slate-900">{role === "user" ? "Your care journey starts with one visit." : "No appointments match this view."}</p>
          <p className="mt-1 text-sm text-slate-500">{role === "user" ? "Book a specialist to see your appointments here." : "Appointments in this status will appear here."}</p>
          {role === "user" && <Link className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#1e3a8a] px-4 py-2.5 text-sm font-semibold text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#1e1b4b]" href="/doctors"><Search className="h-4 w-4" /> Browse Specialists →</Link>}
        </div>
      )}
      {pages > 1 && (
        <nav aria-label="Appointment pages" className="mt-5 flex items-center justify-center gap-3">
          <button className="rounded-lg border border-slate-300 px-4 py-1 text-xs font-medium text-slate-700 disabled:opacity-40" disabled={page <= 1 || loading} onClick={() => { setPage((current) => current - 1); setLoading(true); }} type="button">Previous</button>
          <span className="text-sm text-slate-600">Page {page} of {pages}</span>
          <button className="rounded-lg border border-slate-300 px-4 py-1 text-xs font-medium text-slate-700 disabled:opacity-40" disabled={page >= pages || loading} onClick={() => { setPage((current) => current + 1); setLoading(true); }} type="button">Next</button>
        </nav>
      )}
    </section>
  );
}
