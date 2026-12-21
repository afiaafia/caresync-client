"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";

import { AsyncStateBoundary } from "@/components/async-state-boundary";
import { useToast } from "@/components/toast-provider";
import { apiDelete, apiGet, apiPatch, apiPost, formatDateTime, recordId, type Doctor, type Slot } from "@/lib/api";
import { getApiErrorMessage } from "@/lib/auth-api";

export function SlotManager() {
  const { notify } = useToast();
  const [slots, setSlots] = useState<Slot[]>([]);
  const [startsAt, setStartsAt] = useState("");
  const [endsAt, setEndsAt] = useState("");
  const [consultationFee, setConsultationFee] = useState("");
  const [mode, setMode] = useState<"online" | "in_person">("in_person");
  const [availableModes, setAvailableModes] = useState<("online" | "in_person")[]>(["in_person"]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const loadSlots = useCallback(async () => {
    try {
      setSlots(await apiGet<Slot[]>("/api/slots/mine"));
      setError(null);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([
      apiGet<Slot[]>("/api/slots/mine"),
      apiGet<Doctor>("/api/doctors/me"),
    ])
      .then(([result, doctor]) => {
        if (active) {
          setSlots(result);
          setConsultationFee(String(doctor.consultationFee));
          const modes: ("online" | "in_person")[] = doctor.consultationModes?.length
            ? doctor.consultationModes
            : ["in_person"];
          setAvailableModes(modes);
          setMode(modes[0] ?? "in_person");
          setError(null);
        }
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
  }, []);

  const createSlot = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const starts = new Date(startsAt);
    const ends = new Date(endsAt);
    if (Number.isNaN(starts.getTime()) || Number.isNaN(ends.getTime()) || starts <= new Date() || ends <= starts) {
      notify("Choose a future start time and an end time after it.", "error");
      return;
    }
    setSaving(true);
    try {
      const fee = Number(consultationFee);
      if (!Number.isFinite(fee) || fee < 0) {
        notify("Enter a valid consultation fee.", "error");
        return;
      }
      const body = {
        startsAt: starts.toISOString(),
        endsAt: ends.toISOString(),
        consultationFee: fee,
        mode,
      };
      if (editingId) {
        await apiPatch<Slot>(`/api/slots/${encodeURIComponent(editingId)}`, body);
        notify("Availability slot updated.", "success");
      } else {
        await apiPost<Slot>("/api/slots", body);
        notify("Availability slot added.", "success");
      }
      setStartsAt("");
      setEndsAt("");
      setConsultationFee((current) => current || "0");
      setMode(availableModes[0] ?? "in_person");
      setEditingId(null);
      await loadSlots();
    } catch (requestError) {
      notify(getApiErrorMessage(requestError), "error");
    } finally {
      setSaving(false);
    }
  };

  const editSlot = (slot: Slot) => {
    const toLocalInput = (value: string) => {
      const date = new Date(value);
      return new Date(date.getTime() - date.getTimezoneOffset() * 60_000)
        .toISOString()
        .slice(0, 16);
    };
    setEditingId(recordId(slot));
    setStartsAt(toLocalInput(slot.startsAt));
    setEndsAt(toLocalInput(slot.endsAt));
    setConsultationFee(String(slot.consultationFee ?? "0"));
    setMode((availableModes.includes(slot.mode ?? "in_person") ? slot.mode : availableModes[0]) ?? "in_person");
  };

  const cancelEdit = () => {
    setEditingId(null);
    setStartsAt("");
    setEndsAt("");
    setMode(availableModes[0] ?? "in_person");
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

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7" id="slots">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.15em] text-teal-800">Availability</p>
        <h2 className="mt-2 text-xl font-semibold text-slate-950">Manage appointment slots</h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">Only future, non-overlapping slots can be added. Booked times cannot be edited or removed.</p>
      </div>
      <form className="mt-5 grid gap-4 rounded-xl bg-slate-50 p-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_1fr_auto]" onSubmit={(event) => void createSlot(event)}>
        <label className="text-sm font-medium text-slate-700">Starts at<input className="field-control" onChange={(event) => setStartsAt(event.target.value)} required type="datetime-local" value={startsAt} /></label>
        <label className="text-sm font-medium text-slate-700">Ends at<input className="field-control" onChange={(event) => setEndsAt(event.target.value)} required type="datetime-local" value={endsAt} /></label>
        <label className="text-sm font-medium text-slate-700">Consultation fee (BDT)<input className="field-control" min="0" onChange={(event) => setConsultationFee(event.target.value)} required step="0.01" type="number" value={consultationFee} /></label>
        <label className="text-sm font-medium text-slate-700">Visit mode<select className="field-control" onChange={(event) => setMode(event.target.value === "online" ? "online" : "in_person")} value={mode}>{availableModes.map((availableMode) => <option key={availableMode} value={availableMode}>{availableMode === "online" ? "Online" : "In person"}</option>)}</select></label>
        <div className="flex items-end gap-2">
          <button className="h-11 w-full rounded-xl bg-teal-700 px-5 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-50 sm:w-auto" disabled={saving} type="submit">{saving ? "Saving…" : editingId ? "Save changes" : "Add slot"}</button>
          {editingId && <button className="h-11 rounded-xl border border-slate-300 px-4 text-sm font-semibold text-slate-700 hover:bg-white" onClick={cancelEdit} type="button">Cancel</button>}
        </div>
      </form>
      <div className="mt-5">
        {loading ? <AsyncStateBoundary state="loading" /> : error ? <AsyncStateBoundary state="error" message={error} /> : slots.length ? (
          <ul className="divide-y divide-slate-100">
            {slots.map((slot) => (
              <li className="flex flex-wrap items-center justify-between gap-3 py-4" key={recordId(slot)}>
                <div><p className="text-sm font-semibold text-slate-900">{formatDateTime(slot.startsAt)}</p><p className="mt-1 text-xs capitalize text-slate-500">{slot.status} · {slot.mode === "online" ? "Online" : "In person"} · {slot.consultationFee ?? "Profile fee"} BDT</p></div>
                {slot.status === "available" ? (
                  <div className="flex gap-2">
                    <button className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50" onClick={() => editSlot(slot)} type="button">Edit</button>
                    <button className="rounded-lg border border-rose-200 px-3 py-2 text-sm font-semibold text-rose-800 hover:bg-rose-50" onClick={() => void removeSlot(slot)} type="button">Remove</button>
                  </div>
                ) : <span className="text-xs text-slate-500">Booked slots are locked</span>}
              </li>
            ))}
          </ul>
        ) : <AsyncStateBoundary state="empty" message="Add your first available time to let patients book an appointment." />}
      </div>
    </section>
  );
}
