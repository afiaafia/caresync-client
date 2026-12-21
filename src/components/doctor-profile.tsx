"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

import { EmptyState, ErrorState, LoadingState } from "@/components/async-state";
import { Avatar } from "@/components/avatar";
import { useToast } from "@/components/toast-provider";
import { useAuth } from "@/context/auth-context";
import { getApiErrorMessage } from "@/lib/auth-api";
import {
  apiGet,
  apiPost,
  formatDateTime,
  formatMoney,
  populatedDepartmentName,
  recordId,
  type Appointment,
  type Doctor,
  type Slot,
} from "@/lib/api";

export function DoctorProfile({
  doctorId,
  isDemoProfile = false,
}: {
  doctorId: string;
  isDemoProfile?: boolean;
}) {
  const { user, status } = useAuth();
  const router = useRouter();
  const { notify } = useToast();
  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [bookingSlot, setBookingSlot] = useState<string | null>(null);
  const profilePath = isDemoProfile
    ? `/api/doctors/demo/${encodeURIComponent(doctorId)}`
    : `/api/doctors/${encodeURIComponent(doctorId)}`;

  const loadProfile = useCallback(async () => {
    try {
      const doctorData = await apiGet<Doctor>(profilePath);
      const slotPage = isDemoProfile
        ? { data: [] as Slot[] }
        : await apiGet<{ data: Slot[] }>(`/api/doctors/${encodeURIComponent(doctorId)}/slots?limit=100&page=1`);
      setDoctor(doctorData);
      setSlots(slotPage.data);
      setError(null);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }, [doctorId, isDemoProfile, profilePath]);

  useEffect(() => {
    let active = true;
    Promise.all([
      apiGet<Doctor>(profilePath),
      isDemoProfile
        ? Promise.resolve({ data: [] as Slot[] })
        : apiGet<{ data: Slot[] }>(`/api/doctors/${encodeURIComponent(doctorId)}/slots?limit=100&page=1`),
    ])
      .then(([doctorData, slotPage]) => {
        if (!active) return;
        setDoctor(doctorData);
        setSlots(slotPage.data);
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
  }, [doctorId, isDemoProfile, profilePath]);

  const bookSlot = async (slot: Slot) => {
    if (doctor?.isDemo) {
      notify("Fictional demo profiles cannot be booked.", "info");
      return;
    }
    if (!user || user.role !== "user") {
      notify("Sign in with a patient account to book an appointment.", "info");
      return;
    }
    const slotId = recordId(slot);
    setBookingSlot(slotId);
    try {
      await apiPost<Appointment>("/api/appointments", {
        slotId,
        ...(reason.trim() ? { reason: reason.trim() } : {}),
      });
      notify("Your appointment has been booked.", "success");
      router.push("/appointments");
    } catch (requestError) {
      notify(getApiErrorMessage(requestError), "error");
      await loadProfile();
    } finally {
      setBookingSlot(null);
    }
  };

  if (loading) return <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-12 sm:px-6 lg:px-8"><LoadingState label="Loading specialist profile…" /></main>;
  if (error || !doctor) return <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-12 sm:px-6 lg:px-8"><ErrorState message={error ?? "This specialist profile is not available."} onRetry={() => void loadProfile()} /></main>;

  const availableSlots = slots.filter((slot) => slot.status === "available" && new Date(slot.startsAt) > new Date());

  return (
    <main className="mx-3 my-6 w-auto max-w-7xl flex-1 rounded-[2rem] border border-amber-900/10 bg-white/95 px-4 py-10 shadow-[0_20px_50px_rgba(30,27,75,0.06)] sm:mx-auto sm:my-8 sm:px-6 lg:px-8 lg:py-14 dark:border-amber-400/15 dark:bg-[#0D1224]/90">
      <Link className="text-sm font-semibold text-teal-800 hover:underline" href="/doctors">← Back to specialists</Link>
      {doctor.isDemo && (
        <aside className="mt-5 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm leading-6 text-amber-950" role="note">
          <strong>DEMO PROFILE — NOT A REAL CLINICIAN.</strong> This fictional profile has no verified credentials or patient ratings. It is inactive and cannot be booked.
        </aside>
      )}
      <div className="mt-6 grid items-start gap-8 lg:grid-cols-[1fr_0.82fr]">
        <section className="rounded-[2rem] border border-amber-900/10 bg-white p-6 shadow-[0_20px_50px_rgba(30,27,75,0.06)] sm:p-9 dark:border-amber-400/15 dark:bg-[#0D1224]/90">
          <div className="flex flex-wrap items-start gap-5">
            <Avatar className="size-20 rounded-3xl text-2xl" image={doctor.avatarUrl} name={`${doctor.firstName} ${doctor.lastName}`} />
            <div className="min-w-0 flex-1">
              {doctor.isDemo ? (
                <span className="inline-flex rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-950">DEMO · unverified</span>
              ) : (
                <span className="inline-flex rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">✓ Verified specialist</span>
              )}
              <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950">{doctor.isDemo ? "" : "Dr. "}{doctor.firstName} {doctor.lastName}</h1>
              {doctor.professionalTitle && <p className="mt-1 text-sm text-slate-600">{doctor.professionalTitle}</p>}
              <p className="mt-2 text-base font-medium text-teal-800">{doctor.specialization}</p>
              {doctor.ratingCount ? <p className="mt-2 text-sm font-medium text-amber-700">★ {doctor.averageRating?.toFixed(1)} <span className="font-normal text-slate-500">from {doctor.ratingCount} completed-visit ratings</span></p> : <p className="mt-2 text-sm text-slate-500">No patient ratings yet</p>}
            </div>
          </div>
          <dl className="mt-8 grid gap-5 border-y border-slate-100 py-6 sm:grid-cols-2">
            <div><dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">Department</dt><dd className="mt-1 text-sm font-medium text-slate-900">{populatedDepartmentName(doctor.department) || "Specialist care"}</dd></div>
            <div><dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">Experience</dt><dd className="mt-1 text-sm font-medium text-slate-900">{doctor.yearsOfExperience} years</dd></div>
            <div><dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">Consultation fee</dt><dd className="mt-1 text-sm font-medium text-slate-900">{formatMoney(doctor.consultationFee)} BDT</dd></div>
            <div><dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">Location</dt><dd className="mt-1 text-sm font-medium text-slate-900">{doctor.location || "Not provided"}</dd></div>
            <div><dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">Medical registration</dt><dd className="mt-1 text-sm font-medium text-slate-900">{doctor.isDemo ? "Not applicable — this is a fictional example" : doctor.licenseNumber || "Not provided"}</dd></div>
            <div><dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">Clinic / hospital</dt><dd className="mt-1 text-sm font-medium text-slate-900">{doctor.clinicAffiliation || "Not provided"}</dd></div>
            {doctor.isDemo ? (
              <div><dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">Contact</dt><dd className="mt-1 text-sm font-medium text-slate-900">Unavailable for demo profiles</dd></div>
            ) : doctor.phone ? (
              <div><dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">Contact</dt><dd className="mt-1 text-sm font-medium text-slate-900"><a className="text-teal-800 underline" href={`tel:${doctor.phone}`}>{doctor.phone}</a></dd></div>
            ) : null}
            <div><dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">Consultation modes</dt><dd className="mt-1 text-sm font-medium text-slate-900">{doctor.consultationModes?.map((mode) => mode === "online" ? "Online" : "In person").join(" · ") || "Check available times"}</dd></div>
          </dl>
          {doctor.qualifications?.length ? <section className="mt-6"><h2 className="text-lg font-semibold text-slate-950">Qualifications</h2><ul className="mt-3 list-inside list-disc space-y-1 text-sm leading-6 text-slate-600">{doctor.qualifications.map((qualification) => <li key={qualification}>{qualification}</li>)}</ul></section> : null}
          {doctor.languages?.length ? <p className="mt-5 text-sm text-slate-600"><span className="font-semibold text-slate-900">Languages: </span>{doctor.languages.join(", ")}</p> : null}
          <h2 className="text-lg font-semibold text-slate-950">About the specialist</h2>
          <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-slate-600">{doctor.bio?.trim() || "This specialist has not added a profile description yet."}</p>
          <p className="mt-7 rounded-xl bg-slate-50 p-4 text-xs leading-5 text-slate-600">CareSync is not an emergency service. If you have an urgent medical concern, contact your local emergency service.</p>
        </section>

        <section aria-labelledby="availability-heading" className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8" id="availability">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-teal-800">{doctor.isDemo ? "Demonstration profile" : "Book a visit"}</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950" id="availability-heading">{doctor.isDemo ? "Booking disabled" : "Available times"}</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">{doctor.isDemo ? "Fictional demo records never include appointment slots." : "Select an upcoming time published by this specialist."}</p>
          </div>
          {doctor.isDemo ? (
            <p className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950">This is demonstration data. No appointment availability or booking is offered.</p>
          ) : status === "unauthenticated" && (
            <p className="mt-5 rounded-xl bg-amber-50 p-4 text-sm leading-6 text-amber-900">
              <Link className="font-semibold underline" href={`/login?next=${encodeURIComponent(`/doctors/${doctorId}`)}`}>Sign in</Link> with a patient account to book.
            </p>
          )}
          {!doctor.isDemo && status === "authenticated" && user?.role !== "user" && (
            <p className="mt-5 rounded-xl bg-amber-50 p-4 text-sm leading-6 text-amber-900">Appointments can only be booked from a patient account.</p>
          )}
          {!doctor.isDemo && availableSlots.length ? (
            <>
              <label className="mt-5 block text-sm font-medium text-slate-700">
                Reason for visit <span className="font-normal text-slate-500">(optional)</span>
                <textarea className="field-control min-h-24 resize-y" maxLength={1000} onChange={(event) => setReason(event.target.value)} placeholder="Share a brief reason for your visit" value={reason} />
              </label>
              <ul className="mt-5 space-y-3">
                {availableSlots.map((slot) => (
                  <li className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-4" key={recordId(slot)}>
                    <div><p className="text-sm font-semibold text-slate-900">{formatDateTime(slot.startsAt)}</p><p className="mt-1 text-xs text-slate-500">Until {new Intl.DateTimeFormat(undefined, { timeStyle: "short" }).format(new Date(slot.endsAt))} · {slot.mode === "online" ? "Online" : "In person"} · {formatMoney(slot.consultationFee ?? doctor.consultationFee)} BDT</p></div>
                    {user?.role === "user" ? (
                      <button className="rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 disabled:cursor-wait disabled:opacity-50" disabled={bookingSlot !== null || status !== "authenticated"} onClick={() => void bookSlot(slot)} type="button">
                        {bookingSlot === recordId(slot) ? "Booking…" : "Book"}
                      </button>
                    ) : user ? null : (
                      <Link className="rounded-lg border border-teal-700 px-4 py-2.5 text-sm font-semibold text-teal-800 hover:bg-teal-50" href={`/login?next=${encodeURIComponent(`/doctors/${doctorId}`)}`}>Sign in to book</Link>
                    )}
                  </li>
                ))}
              </ul>
            </>
          ) : !doctor.isDemo ? (
            <div className="mt-6"><EmptyState title="No upcoming times" detail="This specialist has not published an available appointment time. Check back later." /></div>
          ) : null}
        </section>
      </div>
    </main>
  );
}
