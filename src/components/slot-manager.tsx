"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { ChevronLeft, ChevronRight, Pencil, Plus, Search, Trash2, X } from "lucide-react";

import { AsyncStateBoundary } from "@/components/async-state-boundary";
import { useToast } from "@/components/toast-provider";
import { apiDelete, apiGet, apiPatch, apiPost, recordId, type Doctor, type Slot } from "@/lib/api";
import { getApiErrorMessage } from "@/lib/auth-api";

export function SlotManager() {
  const { notify } = useToast();
  const [slots, setSlots] = useState<Slot[]>([]);
  const today = new Date();
  const defaultDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  const [slotDate, setSlotDate] = useState(defaultDate);
  const [startTime, setStartTime] = useState("10:00");
  const [endTime, setEndTime] = useState("10:30");
  const [consultationFee, setConsultationFee] = useState("");
  const [mode, setMode] = useState<"online" | "in_person">("in_person");
  const [availableModes, setAvailableModes] = useState<("online" | "in_person")[]>(["in_person"]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);

  const loadSlots = useCallback(async () => {
    setSlots(await apiGet<Slot[]>("/api/slots/mine"));
  }, []);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        let doctor: Doctor;
        try {
          doctor = await apiGet<Doctor>("/api/doctors/me");
        } catch (doctorError) {
          if (!String(getApiErrorMessage(doctorError)).toLowerCase().includes("not found")) throw doctorError;
          doctor = await apiPost<Doctor>("/api/doctors/me/ensure", {});
        }
        const ownSlots = await apiGet<Slot[]>("/api/slots/mine");
        if (!active) return;
        setSlots(ownSlots);
        setConsultationFee(String(doctor.consultationFee ?? 1500));
        const modes: ("online" | "in_person")[] = doctor.consultationModes?.length
          ? doctor.consultationModes.filter(
              (item): item is "online" | "in_person" => item === "online" || item === "in_person",
            )
          : ["in_person"];
        setAvailableModes(modes);
        setMode(modes[0] ?? "in_person");
        setError(null);
      } catch (requestError) {
        if (active) setError(getApiErrorMessage(requestError));
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!formOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setFormOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [formOpen]);

  const closeModal = () => {
    setFormOpen(false);
    setEditingId(null);
  };

  const submitSlot = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const startsAt = `${slotDate}T${startTime}`;
    const endsAt = `${slotDate}T${endTime}`;
    const starts = new Date(startsAt);
    const ends = new Date(endsAt);
    if (Number.isNaN(starts.getTime()) || Number.isNaN(ends.getTime()) || starts <= new Date() || ends <= starts) {
      notify("Choose a future start time and an end time after it.", "error");
      return;
    }
    const fee = Number(consultationFee);
    if (!Number.isFinite(fee) || fee < 0) {
      notify("Enter a valid consultation fee.", "error");
      return;
    }
    setSaving(true);
    try {
      const body = { startsAt: starts.toISOString(), endsAt: ends.toISOString(), consultationFee: fee, mode };
      if (editingId) {
        await apiPatch<Slot>(`/api/slots/${encodeURIComponent(editingId)}`, body);
        notify("Availability slot updated.", "success");
      } else {
        await apiPost<Slot>("/api/slots", body);
        notify("Availability slot added.", "success");
      }
      setEditingId(null);
      setFormOpen(false);
      await loadSlots();
    } catch (requestError) {
      notify(getApiErrorMessage(requestError), "error");
    } finally {
      setSaving(false);
    }
  };

  const editSlot = (slot: Slot) => {
    const date = new Date(slot.startsAt);
    const localDate = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
    const timeValue = (value: string) => {
      const item = new Date(value);
      return `${String(item.getHours()).padStart(2, "0")}:${String(item.getMinutes()).padStart(2, "0")}`;
    };
    setEditingId(recordId(slot));
    setSlotDate(localDate);
    setStartTime(timeValue(slot.startsAt));
    setEndTime(timeValue(slot.endsAt));
    setConsultationFee(String(slot.consultationFee ?? consultationFee));
    setMode(slot.mode ?? availableModes[0] ?? "in_person");
    setFormOpen(true);
  };

  const removeSlot = async (slot: Slot) => {
    try {
      await apiDelete(`/api/slots/${encodeURIComponent(recordId(slot))}`);
      notify("Availability slot removed.", "success");
      await loadSlots();
    } catch (requestError) {
      notify(getApiErrorMessage(requestError), "error");
    }
  };

  const filteredSlots = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return slots;
    return slots.filter((slot) => {
      const date = new Date(slot.startsAt).toISOString().slice(0, 10);
      return `${date} ${slot.mode === "online" ? "online" : "in-person"} ${slot.status}`.toLowerCase().includes(needle);
    });
  }, [query, slots]);

  const pageCount = Math.max(1, Math.ceil(filteredSlots.length / pageSize));
  const safePage = Math.min(page, pageCount);
  const visibleSlots = filteredSlots.slice((safePage - 1) * pageSize, safePage * pageSize);

  const formatTime = (value: string) => {
    const date = new Date(value);
    return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
  };
  const formatDate = (value: string) => {
    const date = new Date(value);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  };
  const formatFee = (value: number) => `৳${value.toLocaleString("en-US", { maximumFractionDigits: 0 })}`;

  return (
    <section className="overflow-hidden rounded-[1.75rem] border border-amber-900/10 bg-white shadow-[0_18px_45px_rgba(30,27,75,0.07)] dark:border-amber-400/15 dark:bg-[#0D1224]/90" id="slots">
      <div className="flex flex-col gap-4 border-b border-slate-200 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6 dark:border-slate-800">
        <div className="flex min-w-0 flex-col">
          <div className="flex items-center gap-3">
            <h2 className="whitespace-nowrap text-xl font-bold text-[#1e1b4b] dark:text-white">Schedule &amp; Time Slots</h2>
            <span className="shrink-0 rounded-full bg-emerald-100 px-2.5 py-1 text-[10px] font-bold tracking-wide text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300">VERIFIED</span>
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Create and manage consultation availability (automatic overlap prevention)</p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <label className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <span className="sr-only">Filter slots</span>
            <input className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm outline-none focus:border-amber-400 sm:w-56 dark:border-slate-700 dark:bg-slate-900 dark:text-white" onChange={(event) => { setQuery(event.target.value); setPage(1); }} placeholder="Filter date or mode..." value={query} />
          </label>
          <button type="button" onClick={() => { setEditingId(null); setSlotDate(defaultDate); setStartTime("10:00"); setEndTime("10:30"); setConsultationFee("1500"); setMode("in_person"); setFormOpen(true); }} className="inline-flex h-11 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#1e1b4b] px-4 text-sm font-semibold text-amber-200 shadow-sm hover:bg-[#27255f]">
            <Plus className="h-4 w-4" /> Add Slot
          </button>
        </div>
      </div>

      {formOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-xs" onMouseDown={(event) => { if (event.target === event.currentTarget) closeModal(); }}>
          <form role="dialog" aria-modal="true" aria-labelledby="slot-modal-title" className="w-full max-w-lg overflow-hidden rounded-[1.5rem] border border-amber-900/15 bg-white shadow-[0_24px_80px_rgba(15,23,42,0.35)] dark:border-amber-400/20 dark:bg-[#0D1224]" onSubmit={submitSlot}>
            <div className="relative border-b border-slate-200 px-6 py-5 dark:border-slate-800">
              <h3 id="slot-modal-title" className="text-lg font-bold text-[#1e1b4b] dark:text-white">{editingId ? "Edit Consultation Slot" : "Add New Consultation Slot"}</h3>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Doctor ID and clinic affiliation are automatically attached from your session.</p>
              <button type="button" aria-label="Close dialog" onClick={closeModal} className="absolute right-4 top-4 grid size-8 place-items-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-white"><X className="h-4 w-4" /></button>
            </div>
            <div className="space-y-4 px-6 py-5">
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200">Date<input className="field-control" type="date" required value={slotDate} onChange={(event) => setSlotDate(event.target.value)} /></label>
              <div className="grid grid-cols-2 gap-3">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">Start Time<input className="field-control" type="time" required value={startTime} onChange={(event) => setStartTime(event.target.value)} /></label>
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">End Time<input className="field-control" type="time" required value={endTime} onChange={(event) => setEndTime(event.target.value)} /></label>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">Fee (BDT)<input className="field-control" type="number" min="0" required value={consultationFee} onChange={(event) => setConsultationFee(event.target.value)} /></label>
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">Mode<select className="field-control" value={mode} onChange={(event) => setMode(event.target.value === "online" ? "online" : "in_person")}><option value="online">Online</option><option value="in_person">In-Person</option></select></label>
              </div>
            </div>
            <div className="flex justify-end gap-3 border-t border-slate-200 px-6 py-4 dark:border-slate-800">
              <button type="button" onClick={closeModal} className="h-10 rounded-xl border border-slate-300 px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800">Cancel</button>
              <button type="submit" disabled={saving} className="h-10 rounded-xl bg-[#1e1b4b] px-4 text-sm font-semibold text-amber-200 shadow-sm hover:bg-[#27255f] disabled:opacity-50">{saving ? "Publishing..." : editingId ? "Save Changes" : "Publish Time Slot"}</button>
            </div>
          </form>
        </div>
      )}

      <div className="overflow-x-auto">
        {loading ? <AsyncStateBoundary state="loading" /> : error ? <AsyncStateBoundary state="error" message={error} /> : (
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500 dark:bg-slate-900 dark:text-slate-400">
              <tr><th className="px-5 py-3.5">Date</th><th className="px-4 py-3.5">Time Window</th><th className="px-4 py-3.5">Mode</th><th className="px-4 py-3.5">Fee</th><th className="px-4 py-3.5">Status</th><th className="px-5 py-3.5 text-right">Actions</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {visibleSlots.map((slot) => (
                <tr key={recordId(slot)} className="text-slate-700 dark:text-slate-200">
                  <td className="px-5 py-4 font-medium">{formatDate(slot.startsAt)}</td>
                  <td className="px-4 py-4">{formatTime(slot.startsAt)} - {formatTime(slot.endsAt)}</td>
                  <td className="px-4 py-4"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${slot.mode === "online" ? "bg-indigo-100 text-indigo-800 dark:bg-indigo-400/15 dark:text-indigo-300" : "bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-200"}`}>{slot.mode === "online" ? "Online" : "In-Person"}</span></td>
                  <td className="px-4 py-4 font-semibold">{formatFee(Number(slot.consultationFee ?? consultationFee) || 0)}</td>
                  <td className="px-4 py-4"><span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${slot.status === "booked" ? "bg-amber-100 text-amber-800 dark:bg-amber-400/15 dark:text-amber-300" : "bg-emerald-100 text-emerald-800 dark:bg-emerald-400/15 dark:text-emerald-300"}`}>{slot.status === "booked" ? "BOOKED" : "AVAILABLE"}</span></td>
                  <td className="px-5 py-4">
                    <div className="flex justify-end gap-2">
                      <button aria-label="Edit slot" type="button" disabled={slot.status === "booked"} onClick={() => editSlot(slot)} className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 shadow-2xs transition hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button aria-label="Delete slot" type="button" disabled={slot.status === "booked"} onClick={() => void removeSlot(slot)} className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 shadow-2xs transition hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      {!loading && !error && (
        <div className="flex items-center justify-between border-t border-slate-200 px-5 py-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
          <label className="flex items-center gap-2">Items per page
            <select
              className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              value={pageSize}
              onChange={(event) => { setPageSize(Number(event.target.value)); setPage(1); }}
            >
              {[8, 16, 24].map((size) => <option key={size} value={size}>{size}</option>)}
            </select>
          </label>
          <div className="flex items-center gap-2"><button type="button" disabled={safePage <= 1} onClick={() => setPage((current) => Math.max(1, current - 1))} className="grid size-8 place-items-center rounded-lg border border-slate-200 disabled:opacity-40 dark:border-slate-700"><ChevronLeft className="h-4 w-4" /></button><span>Page {safePage} of {pageCount}</span><button type="button" disabled={safePage >= pageCount} onClick={() => setPage((current) => Math.min(pageCount, current + 1))} className="grid size-8 place-items-center rounded-lg border border-slate-200 disabled:opacity-40 dark:border-slate-700"><ChevronRight className="h-4 w-4" /></button></div>
        </div>
      )}
    </section>
  );
}
