"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import {
  Award,
  BriefcaseMedical,
  Building2,
  Check,
  Heart,
  Languages,
  MapPin,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Star,
} from "lucide-react";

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

function QuickTextControls({
  value,
  clearLabel,
  fillLabel,
  onClear,
  onFill,
}: {
  value: string;
  clearLabel: string;
  fillLabel: string;
  onClear: () => void;
  onFill: () => void;
}) {
  return (
    <span className="absolute bottom-2 right-2 flex items-center gap-0.5 rounded-full border border-amber-900/12 bg-white/75 p-0.5 shadow-[0_2px_10px_rgba(30,27,75,0.06)] backdrop-blur-md dark:border-amber-400/20 dark:bg-slate-900/75">
      <button aria-label={fillLabel} className="grid size-6 place-items-center rounded-full text-indigo-900/80 transition hover:bg-indigo-950/10 hover:text-indigo-950 dark:text-amber-300/85 dark:hover:bg-amber-400/15" onClick={onFill} title={fillLabel} type="button"><Sparkles className="size-3" /></button>
      <button aria-label={clearLabel} className={`grid size-6 place-items-center rounded-full transition ${value ? "text-slate-600 hover:bg-rose-500/10 hover:text-rose-600 dark:text-slate-300" : "pointer-events-none text-slate-300 dark:text-slate-700"}`} disabled={!value} onClick={onClear} title={clearLabel} type="button"><RotateCcw className="size-3" /></button>
    </span>
  );
}

export function DoctorProfile({ doctorId }: { doctorId: string }) {
  const { user, status } = useAuth();
  const router = useRouter();
  const { notify } = useToast();
  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [reason, setReason] = useState("");
  const [medicalHistory, setMedicalHistory] = useState("");
  const [phone, setPhone] = useState("");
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
    ]).then(([doctorData, slotPage]) => {
      if (!active) return;
      setDoctor(doctorData);
      setSlots(slotPage.data);
      setError(null);
    }).catch((requestError: unknown) => {
      if (active) setError(getApiErrorMessage(requestError));
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [doctorId, profilePath]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const savedIds = JSON.parse(window.localStorage.getItem(SAVED_DOCTOR_KEY) ?? "[]");
        setSaved(Array.isArray(savedIds) && savedIds.includes(doctorId));
      } catch {
        setSaved(false);
      }
      setPhone(user?.phone?.trim() || "");
    }, 0);
    return () => window.clearTimeout(timer);
  }, [doctorId, user?.phone]);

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

  if (loading) return <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-12 sm:px-6 lg:px-8"><LoadingState label="Loading specialist profile…" /></main>;
  if (error || !doctor) return <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-12 sm:px-6 lg:px-8"><ErrorState message={error ?? "This specialist profile is not available."} onRetry={() => void loadProfile()} /></main>;

  const availableSlots = slots.filter((slot) => slot.status === "available" && new Date(slot.startsAt) > new Date());

  const bookSelectedSlot = async () => {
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
    const notes = [
      reason.trim(),
      medicalHistory.trim() ? `Relevant medical history: ${medicalHistory.trim()}` : "",
    ].filter(Boolean).join("\n").slice(0, 1000);
    setBookingSlot(slotId);
    try {
      const appointment = await apiPost<Appointment>("/api/appointments", {
        slotId,
        ...(notes ? { reason: notes } : {}),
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

  const initials = `${doctor.firstName?.[0] ?? ""}${doctor.lastName?.[0] ?? ""}`.toUpperCase();

  return (
    <main className="relative flex-1 overflow-hidden px-3 py-8 sm:px-6 sm:py-10">
      <div aria-hidden="true" className="pointer-events-none absolute left-[5%] top-20 h-72 w-72 rounded-full bg-indigo-500/10 blur-[90px]" />
      <div aria-hidden="true" className="pointer-events-none absolute bottom-20 right-[4%] h-80 w-80 rounded-full bg-amber-400/10 blur-[100px]" />
      <div className="relative mx-auto w-full max-w-7xl">
        <Link className="inline-flex min-h-11 items-center text-sm font-semibold text-[#1e3a8a] hover:underline dark:text-amber-300" href="/doctors">← Back to specialists</Link>
        <div className="mt-5 grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_390px] xl:grid-cols-[minmax(0,1fr)_430px]">
          <div className="space-y-6">
            <section className="relative rounded-[2rem] border border-amber-900/12 bg-white/75 p-5 shadow-[0_24px_60px_rgba(30,27,75,0.08)] backdrop-blur-2xl sm:p-6 dark:border-amber-400/20 dark:bg-[#0d1428]/75">
              <button aria-label={saved ? "Remove specialist from saved doctors" : "Save specialist"} aria-pressed={saved} className={`absolute right-4 top-4 inline-flex min-h-11 items-center gap-2 rounded-full border px-3 text-xs font-semibold shadow-sm backdrop-blur-xl transition-all hover:-translate-y-0.5 ${saved ? "border-amber-400 bg-amber-400 text-[#1e1b4b]" : "border-amber-300/60 bg-white/90 text-[#1e3a8a] dark:bg-[#0d1428]/90"}`} onClick={toggleSaved} type="button">
                <Heart className={`size-4 ${saved ? "fill-current" : ""}`} />Save
              </button>
              <div className="flex items-start gap-5 pr-20">
                <div className="h-40 w-36 shrink-0 overflow-hidden rounded-2xl border border-amber-900/15 bg-slate-100 shadow-sm dark:border-amber-400/20">
                  {doctor.avatarUrl ? <img alt={`Dr. ${doctor.firstName} ${doctor.lastName}`} className="h-full w-full rounded-2xl object-cover object-top" src={doctor.avatarUrl} /> : <div className="grid h-full w-full place-items-center rounded-2xl bg-gradient-to-br from-[#1e1b4b] to-[#1e3a8a] text-2xl font-semibold text-amber-300">{initials}</div>}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap gap-2 pr-16">
                    <span className="rounded-full bg-[#1e1b4b]/10 px-3 py-1 text-xs font-bold text-[#1e3a8a] dark:bg-amber-400/10 dark:text-amber-300">{populatedDepartmentName(doctor.department) || doctor.specialization}</span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800 dark:bg-emerald-400/10 dark:text-emerald-300"><ShieldCheck className="size-3.5" />Verified Specialist</span>
                  </div>
                  <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950 dark:text-white">Dr. {doctor.firstName} {doctor.lastName}</h1>
                  <p className="text-sm font-medium text-[#1e3a8a] dark:text-amber-300">{doctor.specialization}</p>
                  {doctor.professionalTitle && <p className="text-xs text-slate-500 dark:text-slate-400">{doctor.professionalTitle}</p>}
                  <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                    {doctor.ratingCount ? <span className="inline-flex items-center gap-1 font-semibold text-amber-700 dark:text-amber-300"><Star className="size-3.5 fill-current" />{doctor.averageRating?.toFixed(1)} ({doctor.ratingCount})</span> : <span className="text-slate-500">No patient ratings yet</span>}
                    <span className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300"><BriefcaseMedical className="size-3.5 text-[#1e3a8a]" />{doctor.yearsOfExperience} yrs exp</span>
                  </div>
                  <div className="mt-3 grid gap-2 text-xs text-slate-600 sm:grid-cols-2 dark:text-slate-300">
                    <div className="flex gap-2"><Award className="mt-0.5 size-3.5 shrink-0 text-amber-600" /><span><span className="block text-[10px] text-slate-500">BMDC Registration</span>{doctor.licenseNumber || "Not provided"}</span></div>
                    <div className="flex gap-2"><Building2 className="mt-0.5 size-3.5 shrink-0 text-amber-600" /><span><span className="block text-[10px] text-slate-500">Clinic</span>{doctor.clinicAffiliation || "Not provided"}</span></div>
                    <div className="flex gap-2"><MapPin className="mt-0.5 size-3.5 shrink-0 text-amber-600" /><span><span className="block text-[10px] text-slate-500">Location</span>{doctor.location || "Not provided"}</span></div>
                    <div className="flex gap-2"><Languages className="mt-0.5 size-3.5 shrink-0 text-amber-600" /><span><span className="block text-[10px] text-slate-500">Languages</span>{doctor.languages?.join(", ") || "Not provided"}</span></div>
                  </div>
                </div>
              </div>
            </section>

            <section className="rounded-[2rem] border border-amber-900/12 bg-white/75 p-5 backdrop-blur-2xl sm:p-6 dark:border-amber-400/20 dark:bg-[#0d1428]/75">
              <h2 className="text-lg font-semibold text-slate-950 dark:text-white">Clinical Biography & Qualifications</h2>
              <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-slate-600 dark:text-slate-300">{doctor.bio?.trim() || "This specialist has not added a profile description yet."}</p>
              {doctor.qualifications?.length ? <div className="mt-4 flex flex-wrap gap-2">{doctor.qualifications.map((qualification) => <span className="rounded-full border border-[#1e3a8a]/15 bg-[#1e3a8a]/[0.07] px-3 py-1.5 text-xs font-semibold text-[#1e1b4b] dark:border-amber-400/20 dark:bg-amber-400/10 dark:text-amber-200" key={qualification}>{qualification}</span>)}</div> : null}
            </section>

            <section className="rounded-[2rem] border border-amber-900/12 bg-white/75 p-5 backdrop-blur-2xl sm:p-6 dark:border-amber-400/20 dark:bg-[#0d1428]/75">
              <h2 className="text-lg font-semibold text-slate-950 dark:text-white">Patient Reviews ({doctor.ratingCount ?? 0})</h2>
              {doctor.ratingCount ? <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">★ {doctor.averageRating?.toFixed(1)} based on {doctor.ratingCount} completed-visit rating{doctor.ratingCount === 1 ? "" : "s"}.</p> : <p className="mt-3 text-sm text-slate-500">No published patient reviews or completed-visit ratings yet.</p>}
            </section>
          </div>

          <aside aria-labelledby="availability-heading" className="h-fit self-start rounded-[1.75rem] border border-amber-900/15 bg-white/95 p-4 shadow-[0_20px_50px_rgba(30,27,75,0.08)] backdrop-blur-xl lg:sticky lg:top-24 dark:border-amber-400/20 dark:bg-[#0d1428]/95" id="availability">
            <div className="flex items-center justify-between gap-3 border-b border-slate-200/80 pb-3 dark:border-slate-800">
              <h2 className="text-lg font-bold text-slate-950 dark:text-white" id="availability-heading">Book Consultation Slot</h2>
              <p className="shrink-0 text-xl font-extrabold text-[#1e1b4b] dark:text-amber-300">৳{formatMoney(doctor.consultationFee)}</p>
            </div>
            {status === "unauthenticated" ? (
              <p className="mt-5 rounded-xl bg-amber-50 p-4 text-sm leading-6 text-amber-900"><Link className="font-semibold underline" href={`/login?next=${encodeURIComponent(`/doctors/${doctorId}`)}`}>Sign in</Link> with a patient account to book.</p>
            ) : status === "authenticated" && user?.role !== "user" ? (
              <p className="mt-5 rounded-xl bg-amber-50 p-4 text-sm leading-6 text-amber-900">Appointments can only be booked from a patient account.</p>
            ) : availableSlots.length ? (
              <div className="mt-3 space-y-2.5">
                <div className="rounded-2xl border border-slate-200/90 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-900/60">
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-200">Select Available Date &amp; Time</p>
                  <div className="mt-2.5 max-h-44 space-y-1.5 overflow-y-auto pr-1" role="radiogroup" aria-label="Available consultation slots">
                    {availableSlots.map((slot) => {
                      const id = recordId(slot);
                      const selected = selectedSlotId === id;
                      const startObj = new Date(slot.startsAt);
                      const endObj = new Date(slot.endsAt);
                      const dateStr = startObj.toLocaleDateString("en-CA");
                      const timeStr = `${startObj.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false })} - ${endObj.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false })}`;
                      return (
                        <button
                          aria-checked={selected}
                          className={`flex w-full items-center gap-3 rounded-xl border bg-white px-2.5 py-2 text-left transition-all dark:bg-slate-950/80 ${
                            selected
                              ? "border-[#1e3a8a] ring-2 ring-amber-400/45 shadow-sm"
                              : "border-slate-200/90 hover:border-amber-400/60 dark:border-slate-800"
                          }`}
                          key={id}
                          onClick={() => setSelectedSlotId(id)}
                          role="radio"
                          type="button"
                        >
                          <span className={`grid size-4 shrink-0 place-items-center rounded-full border ${selected ? "border-[#1e3a8a] bg-[#1e3a8a] text-white" : "border-slate-300 dark:border-slate-600"}`}>
                            {selected && <span className="size-1.5 rounded-full bg-white" />}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block text-xs font-bold text-slate-900 dark:text-white">{dateStr}</span>
                            <span className="mt-1 flex items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-300">
                              <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${slot.mode === "online" ? "bg-sky-500/15 text-sky-700 dark:text-sky-300" : "bg-amber-500/15 text-amber-800 dark:text-amber-300"}`}>
                                {slot.mode === "online" ? "Online" : "In-Person"}
                              </span>
                              <span>{timeStr}</span>
                            </span>
                          </span>
                          <span className="shrink-0 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                            Available
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <label className="block text-xs font-bold text-slate-800 dark:text-slate-200">Contact Phone
                  <input className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium outline-none focus:border-amber-500/60 focus:ring-4 focus:ring-amber-500/15 dark:border-slate-700 dark:bg-slate-950/60" onChange={(event) => setPhone(event.target.value)} placeholder="+880 1XXX-XXXXXX" value={phone} />
                </label>

                <label className="block text-xs font-bold text-slate-800 dark:text-slate-200">Primary Symptoms / Reason for Visit
                  <span className="relative mt-1.5 block">
                    <textarea className="w-full resize-none rounded-xl border border-slate-200 bg-white px-3 pb-9 pt-2.5 text-xs outline-none focus:border-amber-500/60 focus:ring-4 focus:ring-amber-500/15 dark:border-slate-700 dark:bg-slate-950/60" maxLength={1000} onChange={(event) => setReason(event.target.value)} placeholder="Describe your primary symptoms…" rows={2} value={reason} />
                    <QuickTextControls value={reason} clearLabel="Clear symptoms" fillLabel="Quick fill symptoms" onClear={() => setReason("")} onFill={() => setReason("Persistent headache and mild fever for the last 2 days; seeking specialist evaluation.")} />
                  </span>
                </label>

                <label className="block text-xs font-bold text-slate-800 dark:text-slate-200">Relevant Medical History (Optional)
                  <span className="relative mt-1.5 block">
                    <textarea className="w-full resize-none rounded-xl border border-slate-200 bg-white px-3 pb-9 pt-2.5 text-xs outline-none focus:border-amber-500/60 focus:ring-4 focus:ring-amber-500/15 dark:border-slate-700 dark:bg-slate-950/60" maxLength={500} onChange={(event) => setMedicalHistory(event.target.value)} placeholder="Past conditions, allergies, or current medications…" rows={2} value={medicalHistory} />
                    <QuickTextControls value={medicalHistory} clearLabel="Clear medical history" fillLabel="Quick fill medical history" onClear={() => setMedicalHistory("")} onFill={() => setMedicalHistory("No known chronic conditions or drug allergies; currently taking no regular medication.")} />
                  </span>
                </label>

                {user?.role === "user" && (
                  <button className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#1e1b4b] via-[#1e3a8a] to-[#1e1b4b] px-4 py-2.5 text-xs font-bold text-amber-100 shadow-[0_12px_28px_rgba(30,27,75,0.22)] ring-1 ring-amber-400/30 transition-all hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60" disabled={bookingSlot !== null || status !== "authenticated" || !selectedSlotId} onClick={() => void bookSelectedSlot()} type="button">
                    {bookingSlot ? "Securing Slot & Opening Checkout…" : doctor.consultationFee > 0 ? "Confirm & Book Slot →" : "Confirm Slot & Book"}
                  </button>
                )}
              </div>
            ) : (
              <div className="mt-6"><EmptyState title="No upcoming times" detail="This specialist has not published an available appointment time. Check back later." /></div>
            )}
          </aside>
        </div>
      </div>
    </main>
  );
}
