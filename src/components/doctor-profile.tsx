"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { Award, BriefcaseMedical, Building2, Check, Heart, Languages, MapPin, RotateCcw, ShieldCheck, Sparkles, Star } from "lucide-react";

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

const SAVED_DOCTOR_KEY = "caresync-saved-doctors";

export function DoctorProfile({
  doctorId,
}: {
  doctorId: string;
}) {
  const { user, status } = useAuth();
  const router = useRouter();
  const { notify } = useToast();
  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [reason, setReason] = useState("");
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [bookingSlot, setBookingSlot] = useState<string | null>(null);
  const profilePath = `/api/doctors/${encodeURIComponent(doctorId)}`;

  const loadProfile = useCallback(async () => {
    try {
      const doctorData = await apiGet<Doctor>(profilePath);
      const slotPage = await apiGet<{ data: Slot[] }>(`/api/doctors/${encodeURIComponent(doctorId)}/slots?limit=100&page=1`);
      setDoctor(doctorData);
      setSlots(slotPage.data);
      setError(null);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }, [doctorId, profilePath]);

  useEffect(() => {
    let active = true;
    Promise.all([
      apiGet<Doctor>(profilePath),
      apiGet<{ data: Slot[] }>(`/api/doctors/${encodeURIComponent(doctorId)}/slots?limit=100&page=1`),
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
  }, [doctorId, profilePath]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const savedIds = JSON.parse(window.localStorage.getItem(SAVED_DOCTOR_KEY) ?? "[]");
        setSaved(Array.isArray(savedIds) && savedIds.includes(doctorId));
      } catch {
        setSaved(false);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, [doctorId]);

  const toggleSaved = () => {
    try {
      const stored = JSON.parse(window.localStorage.getItem(SAVED_DOCTOR_KEY) ?? "[]");
      const savedIds: string[] = Array.isArray(stored) ? stored.filter((id): id is string => typeof id === "string") : [];
      const next = savedIds.includes(doctorId) ? savedIds.filter((id) => id !== doctorId) : [...savedIds, doctorId];
      window.localStorage.setItem(SAVED_DOCTOR_KEY, JSON.stringify(next));
      setSaved(next.includes(doctorId));
      notify(next.includes(doctorId) ? "Specialist saved." : "Specialist removed from saved list.", "success");
    } catch {
      notify("Your saved specialists could not be updated.", "error");
    }
  };

  const bookSelectedSlot = async () => {
    if (!doctor) return;
    if (!user || user.role !== "user") {
      notify("Sign in with a patient account to book an appointment.", "info");
      return;
    }
    const slot = availableSlots.find((item) => recordId(item) === selectedSlotId);
    if (!slot) {
      notify("Select an available appointment slot.", "error");
      return;
    }
    const slotId = recordId(slot);
    setBookingSlot(slotId);
    try {
      const appointment = await apiPost<Appointment>("/api/appointments", {
        slotId,
        ...(reason.trim() ? { reason: reason.trim() } : {}),
      });
      notify("Your appointment has been booked.", "success");
      if (doctor.consultationFee > 0) router.push(`/payments/${encodeURIComponent(recordId(appointment))}`);
      else router.push("/appointments");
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
  const initials = `${doctor.firstName?.[0] ?? ""}${doctor.lastName?.[0] ?? ""}`.toUpperCase();

  return (
    <main className="relative flex-1 overflow-hidden px-3 py-8 sm:px-6 sm:py-10">
      <div aria-hidden="true" className="pointer-events-none absolute left-[5%] top-20 h-72 w-72 rounded-full bg-indigo-500/10 blur-[90px]" />
      <div aria-hidden="true" className="pointer-events-none absolute bottom-20 right-[4%] h-80 w-80 rounded-full bg-amber-400/10 blur-[100px]" />
      <div className="relative mx-auto w-full max-w-7xl">
        <Link className="inline-flex min-h-11 items-center text-sm font-semibold text-[#1e3a8a] hover:underline dark:text-amber-300" href="/doctors">← Back to specialists</Link>
        <div className="mt-5 grid items-stretch gap-7 lg:grid-cols-[minmax(0,1fr)_390px] xl:grid-cols-[minmax(0,1fr)_430px]">
          <div className="space-y-6">
            <section className="rounded-[2.25rem] border border-amber-900/12 bg-white/75 p-5 shadow-[0_24px_60px_rgba(30,27,75,0.08)] backdrop-blur-2xl sm:p-8 dark:border-amber-400/20 dark:bg-[#0d1428]/75">
              <div className="flex flex-col gap-6 sm:flex-row">
                <div className="relative mx-auto shrink-0 sm:mx-0">
                  <div className="w-full sm:w-56 h-56 sm:h-full min-h-[210px] rounded-2xl object-cover object-top shadow-md border border-amber-900/15">
                    {doctor.avatarUrl ? (
                      <Avatar className="h-full w-full !rounded-2xl object-cover object-top" image={doctor.avatarUrl} name={`${doctor.firstName} ${doctor.lastName}`} size={160} />
                    ) : (
                      <div className="grid h-full w-full place-items-center rounded-2xl bg-gradient-to-br from-[#1e1b4b] to-[#1e3a8a] text-3xl font-semibold text-amber-300">{initials}</div>
                    )}
                  </div>
                  <button aria-label={saved ? "Remove specialist from saved doctors" : "Save specialist"} aria-pressed={saved} className={`absolute -right-3 -bottom-3 grid size-11 place-items-center rounded-full border backdrop-blur-xl shadow-lg transition-all duration-300 hover:-translate-y-0.5 ${saved ? "border-amber-400 bg-amber-400 text-[#1e1b4b]" : "border-amber-300/60 bg-white/90 text-[#1e3a8a] dark:bg-[#0d1428]/90"}`} onClick={toggleSaved} type="button">
                    <Heart className={`size-5 ${saved ? "fill-current" : ""}`} />
                  </button>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap gap-2">
                    <span className="rounded-full bg-[#1e1b4b]/10 px-3 py-1 text-xs font-bold text-[#1e3a8a] dark:bg-amber-400/10 dark:text-amber-300">{populatedDepartmentName(doctor.department) || doctor.specialization}</span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 dark:bg-emerald-400/10 dark:text-emerald-300"><ShieldCheck className="size-3.5" />Verified Specialist</span>
                  </div>
                  <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl dark:text-white">Dr. {doctor.firstName} {doctor.lastName}</h1>
                  <p className="mt-1 text-base font-medium text-[#1e3a8a] dark:text-amber-300">{doctor.specialization}</p>
                  {doctor.professionalTitle && <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{doctor.professionalTitle}</p>}
                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
                    {doctor.ratingCount ? <span className="inline-flex items-center gap-1 font-semibold text-amber-700 dark:text-amber-300"><Star className="size-4 fill-current" />{doctor.averageRating?.toFixed(1)} <span className="font-normal text-slate-500">({doctor.ratingCount})</span></span> : <span className="text-slate-500">No patient ratings yet</span>}
                    <span className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300"><BriefcaseMedical className="size-4 text-[#1e3a8a] dark:text-amber-300" />{doctor.yearsOfExperience} yrs exp</span>
                  </div>
                  <div className="mt-5 grid gap-3 text-sm text-slate-600 sm:grid-cols-2 dark:text-slate-300">
                    <div className="flex gap-2"><Award className="mt-0.5 size-4 shrink-0 text-amber-600" /><span><span className="block text-xs text-slate-500">Registration</span>{doctor.licenseNumber || "Not provided"}</span></div>
                    <div className="flex gap-2"><Building2 className="mt-0.5 size-4 shrink-0 text-amber-600" /><span><span className="block text-xs text-slate-500">Affiliation</span>{doctor.clinicAffiliation || "Not provided"}</span></div>
                    <div className="flex gap-2"><MapPin className="mt-0.5 size-4 shrink-0 text-amber-600" /><span><span className="block text-xs text-slate-500">Location</span>{doctor.location || "Not provided"}</span></div>
                    <div className="flex gap-2"><Languages className="mt-0.5 size-4 shrink-0 text-amber-600" /><span><span className="block text-xs text-slate-500">Languages</span>{doctor.languages?.join(", ") || "Not provided"}</span></div>
                  </div>
                </div>
              </div>
            </section>

            <section className="rounded-[2rem] border border-amber-900/12 bg-white/75 p-5 backdrop-blur-2xl sm:p-8 dark:border-amber-400/20 dark:bg-[#0d1428]/75">
              <h2 className="text-xl font-semibold text-slate-950 dark:text-white">Clinical Biography & Qualifications</h2>
              <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-slate-600 dark:text-slate-300">{doctor.bio?.trim() || "This specialist has not added a profile description yet."}</p>
              {doctor.qualifications?.length ? (
                <div className="mt-5"><p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">Qualifications</p><div className="flex flex-wrap gap-2">{doctor.qualifications.map((qualification) => <span className="rounded-full border border-[#1e3a8a]/15 bg-[#1e3a8a]/[0.07] px-3 py-1.5 text-xs font-semibold text-[#1e1b4b] dark:border-amber-400/20 dark:bg-amber-400/10 dark:text-amber-200" key={qualification}>{qualification}</span>)}</div></div>
              ) : null}
            </section>

            <section className="rounded-[2rem] border border-amber-900/12 bg-white/75 p-5 backdrop-blur-2xl sm:p-8 dark:border-amber-400/20 dark:bg-[#0d1428]/75">
              <h2 className="text-xl font-semibold text-slate-950 dark:text-white">Patient Reviews</h2>
              {doctor.ratingCount ? (
                <div className="mt-4 rounded-2xl border border-amber-300/30 bg-amber-50/50 p-4 dark:bg-amber-400/5">
                  <p className="text-2xl font-semibold text-[#1e1b4b] dark:text-amber-300">★ {doctor.averageRating?.toFixed(1)}</p>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Based on {doctor.ratingCount} completed-visit rating{doctor.ratingCount === 1 ? "" : "s"}.</p>
                </div>
              ) : <p className="mt-3 text-sm text-slate-500">No published patient reviews or completed-visit ratings yet.</p>}
            </section>

            <p className="rounded-2xl border border-amber-200/50 bg-amber-50/60 p-4 text-xs leading-5 text-amber-950 dark:border-amber-400/20 dark:bg-amber-400/5 dark:text-amber-100">CareSync is not an emergency service. If you have an urgent medical concern, contact your local emergency service immediately.</p>
          </div>

          <aside aria-labelledby="availability-heading" className="rounded-[2rem] border border-amber-900/15 bg-white/90 p-5 shadow-[0_24px_60px_rgba(30,27,75,0.08)] backdrop-blur-xl self-start h-fit self-start h-fit lg:sticky lg:top-24 sm:p-6 dark:bg-[#0d1428]/90" id="availability">
            <div className="flex items-stretch justify-between gap-3">
              <div><p className="text-xs font-bold uppercase tracking-[0.16em] text-[#1e3a8a] dark:text-amber-300">Consultation</p><h2 className="mt-1 text-xl font-semibold text-slate-950 dark:text-white" id="availability-heading">Book Consultation Slot</h2></div>
              <div className="shrink-0 text-right"><p className="text-xl font-bold text-[#1e1b4b] dark:text-amber-300">৳{formatMoney(doctor.consultationFee)}</p></div>
            </div>

            {status === "unauthenticated" ? (
              <p className="mt-5 rounded-xl bg-amber-50 p-4 text-sm leading-6 text-amber-900"><Link className="font-semibold underline" href={`/login?next=${encodeURIComponent(`/doctors/${doctorId}`)}`}>Sign in</Link> with a patient account to book.</p>
            ) : status === "authenticated" && user?.role !== "user" ? (
              <p className="mt-5 rounded-xl bg-amber-50 p-4 text-sm leading-6 text-amber-900">Appointments can only be booked from a patient account.</p>
            ) : availableSlots.length ? (
              <>
                <div className="mt-5 max-h-44 space-y-2.5 overflow-y-auto pr-1" role="radiogroup" aria-label="Available consultation slots">
                  {availableSlots.map((slot) => {
                    const id = recordId(slot);
                    const selected = selectedSlotId === id;
                    return (
                      <button aria-checked={selected} className={`flex min-h-11 w-full items-center gap-3 rounded-2xl border p-3 text-left transition-all duration-300 ${selected ? "border-[#1e3a8a] bg-[#1e3a8a]/[0.07] ring-2 ring-amber-400/45 dark:border-amber-400/70 dark:bg-amber-400/[0.08]" : "border-slate-200 bg-white/60 hover:border-amber-400/50 hover:bg-amber-50/40 dark:border-slate-700 dark:bg-slate-950/30"}`} key={id} onClick={() => setSelectedSlotId(id)} role="radio" type="button">
                        <span className={`grid size-5 shrink-0 place-items-center rounded-full border ${selected ? "border-[#1e3a8a] bg-[#1e3a8a] text-amber-300" : "border-slate-300"}`}>{selected && <Check className="size-3" />}</span>
                        <span className="min-w-0 flex-1"><span className="block text-sm font-semibold text-slate-900 dark:text-white">{formatDateTime(slot.startsAt)}</span><span className="mt-0.5 block text-xs text-slate-500">Until {new Intl.DateTimeFormat(undefined, { timeStyle: "short" }).format(new Date(slot.endsAt))}</span></span>
                        <span className="shrink-0 rounded-full bg-amber-100 px-2 py-1 text-[10px] font-bold text-amber-900 dark:bg-amber-400/15 dark:text-amber-300">{slot.mode === "online" ? "Online" : "In-Person"}</span>
                      </button>
                    );
                  })}
                </div>
                <label className="mt-5 block text-sm font-medium text-slate-700 dark:text-slate-200">
                  Primary Symptoms / Reason for Visit
                  <span className="relative mt-2 block">
                    <div className="relative">
                <textarea className="min-h-24 w-full resize-y rounded-2xl border border-slate-200/80 bg-white/65 px-4 pb-12 pt-3 text-sm outline-none backdrop-blur-xl transition-all focus:border-amber-500/60 focus:ring-4 focus:ring-amber-500/15 dark:border-slate-700 dark:bg-slate-950/45 dark:text-white" maxLength={1000} onChange={(event) => setReason(event.target.value)} placeholder="Share a brief reason for your visit" value={reason} />
                <div className="absolute bottom-2 right-2 flex items-center gap-1 rounded-full border border-emerald-500/25 bg-white/95 px-1.5 py-0.5 shadow-sm backdrop-blur-sm dark:border-amber-400/25 dark:bg-slate-900/95">
                  <button
                    aria-label="Auto-fill sample symptom"
                    className="flex size-5 items-center justify-center rounded-full bg-teal-600 text-[10px] font-bold text-white transition hover:scale-110 hover:bg-teal-700"
                    onClick={() => {
                      const next = symptomPresets[Math.floor(Math.random() * symptomPresets.length)];
                      const setterMatch = c.match(/onChange={(event)s*=>s*([a-zA-Z0-9_]+)(event.target.value)}/);
                      if (setterMatch) {
                        const ta = document.querySelector("textarea");
                        if (ta) {
                          const nativeSetter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, "value")?.set;
                          nativeSetter?.call(ta, next);
                          ta.dispatchEvent(new Event("input", { bubbles: true }));
                        }
                      }
                    }}
                    title="Auto-fill symptom note"
                    type="button"
                  >
                    ✨
                  </button>
                  <button
                    aria-label="Clear symptom note"
                    className="flex size-5 items-center justify-center rounded-full bg-emerald-600 text-[10px] font-bold text-white transition hover:scale-110 hover:bg-emerald-700"
                    onClick={() => {
                      const ta = document.querySelector("textarea");
                      if (ta) {
                        const nativeSetter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, "value")?.set;
                        nativeSetter?.call(ta, "");
                        ta.dispatchEvent(new Event("input", { bubbles: true }));
                      }
                    }}
                    title="Clear note"
                    type="button"
                  >
                    G
                  </button>
                </div>
              </div>
                    <span className="absolute bottom-2.5 right-2.5 flex items-center gap-1 rounded-full border border-amber-400/35 bg-white/85 p-1 shadow-[0_8px_22px_rgba(30,27,75,0.12)] backdrop-blur-xl dark:bg-[#0d1428]/90">
                      <button aria-label="Quick fill symptoms" className="grid size-8 place-items-center rounded-full text-[#1e3a8a] transition hover:bg-amber-100 hover:text-[#1e1b4b] dark:text-amber-300" onClick={() => setReason("Persistent headache and mild fever for the last 2 days; seeking specialist evaluation.")} type="button"><Sparkles className="size-4" /></button>
                      <button aria-label="Clear symptoms" className={`grid size-8 place-items-center rounded-full transition ${reason ? "text-rose-600 hover:bg-rose-50" : "pointer-events-none text-slate-300 opacity-50"}`} disabled={!reason} onClick={() => setReason("")} type="button"><RotateCcw className="size-4" /></button>
                    </span>
                  </span>
                </label>
                {user?.role === "user" ? (
                  <button className="mt-4 min-h-11 w-full rounded-xl bg-gradient-to-r from-[#1e1b4b] via-[#1e3a8a] to-[#1e1b4b] px-4 py-3 text-sm font-semibold text-amber-100 shadow-[0_12px_28px_rgba(30,27,75,0.22)] ring-1 ring-amber-400/30 transition-all duration-300 hover:-translate-y-0.5 disabled:cursor-wait disabled:opacity-60" disabled={bookingSlot !== null || status !== "authenticated" || !selectedSlotId} onClick={() => void bookSelectedSlot()} type="button">
                    {bookingSlot ? "Booking…" : doctor.consultationFee > 0 ? "Confirm & Pay via SSLCommerz ✨" : "Confirm & Book Slot ✨"}
                  </button>
                ) : null}
              </>
            ) : (
              <div className="mt-6"><EmptyState title="No upcoming times" detail="This specialist has not published an available appointment time. Check back later." /></div>
            )}
          </aside>
        </div>
      </div>
    </main>
  );
}
