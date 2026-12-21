"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";

import { AsyncStateBoundary } from "@/components/async-state-boundary";
import { ProtectedRoute } from "@/components/protected-route";
import { useToast } from "@/components/toast-provider";
import { useAuth } from "@/context/auth-context";
import {
  apiGet,
  apiRequest,
  formatDateTime,
  populatedDoctor,
  recordId,
  type ApiPage,
  type Appointment,
  type PatientHistory,
} from "@/lib/api";
import { getApiErrorMessage } from "@/lib/auth-api";

const downloadConsultationRecord = (
  record: NonNullable<PatientHistory["records"]>[number],
  patientName?: string,
) => {
  const contents = [
    "CareSync consultation record",
    `Patient: ${patientName ?? "Patient"}`,
    `Record date: ${formatDateTime(record.updatedAt)}`,
    `Appointment: ${record.appointmentId}`,
    "",
    "Consultation notes",
    record.consultationNotes,
    "",
    "Assessment",
    record.assessment || "Not recorded",
    "",
    "Prescriptions",
    ...(record.prescriptions.length
      ? record.prescriptions.map(
          (item) => `${item.medicine}: ${item.instructions}`,
        )
      : ["No prescriptions recorded"]),
  ];
  const url = URL.createObjectURL(
    new Blob([contents.join("\n")], { type: "text/plain;charset=utf-8" }),
  );
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `caresync-consultation-${record.appointmentId}.txt`;
  anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
};

function MedicalRecordsContent({ initialPatientId }: { initialPatientId?: string }) {
  const { user } = useAuth();
  const { notify } = useToast();
  const [patientId, setPatientId] = useState(initialPatientId ?? "");
  const [history, setHistory] = useState<PatientHistory | null>(null);
  const [operatorQueue, setOperatorQueue] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedAppointment, setSelectedAppointment] = useState("");
  const [notes, setNotes] = useState("");
  const [assessment, setAssessment] = useState("");
  const [prescriptions, setPrescriptions] = useState<{ medicine: string; instructions: string }[]>([]);
  const [saving, setSaving] = useState(false);

  const loadHistory = useCallback(async (id?: string) => {
    if (user?.role === "operator" && !id) {
      try {
        const queue = await apiGet<ApiPage<Appointment>>("/api/appointments?limit=100");
        setOperatorQueue(queue.data);
        setHistory(null);
        setError(null);
      } catch (requestError) {
        setError(getApiErrorMessage(requestError));
      } finally {
        setLoading(false);
      }
      return;
    }

    if (user?.role === "admin" && !id) {
      setHistory(null);
      return;
    }
    try {
      const path = id
        ? `/api/medical-records?patientId=${encodeURIComponent(id)}`
        : "/api/medical-records";
      const result = await apiGet<PatientHistory>(path);
      setHistory(result);
      setPatientId(id ?? user?.id ?? "");
      setError(null);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (!user) return;
    const id = initialPatientId ?? (user.role === "user" ? user.id : undefined);
    let active = true;
    if (user.role === "admin" && !id) return () => { active = false; };

    const request =
      user.role === "operator" && !id
        ? apiGet<ApiPage<Appointment>>("/api/appointments?limit=100").then((queue) => {
            if (active) setOperatorQueue(queue.data);
          })
        : apiGet<PatientHistory>(
            id
              ? `/api/medical-records?patientId=${encodeURIComponent(id)}`
              : "/api/medical-records",
          ).then((result) => {
            if (!active) return;
            setHistory(result);
            setPatientId(id ?? user.id);
          });
    void request
      .catch((requestError: unknown) => {
        if (active) setError(getApiErrorMessage(requestError));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [initialPatientId, user]);

  const choosePatient = (id: string) => {
    setPatientId(id);
    setLoading(true);
    setSelectedAppointment("");
    void loadHistory(id);
  };

  const patientIds = useMemo(
    () => [...new Set(operatorQueue.map((appointment) => appointment.patientId))],
    [operatorQueue],
  );
  const appointmentToEdit = history?.appointments.find(
    (appointment) => recordId(appointment) === selectedAppointment,
  );

  const openConsultation = (appointment: Appointment) => {
    const id = recordId(appointment);
    const record = history?.records.find((item) => item.appointmentId === id);
    setSelectedAppointment(id);
    setNotes(record?.consultationNotes ?? "");
    setAssessment(record?.assessment ?? "");
    setPrescriptions(record?.prescriptions ?? []);
  };

  const saveConsultation = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedAppointment) return;
    setSaving(true);
    try {
      await apiRequest(`/api/medical-records/appointments/${encodeURIComponent(selectedAppointment)}/consultation`, {
        method: "PUT",
        body: JSON.stringify({ consultationNotes: notes, assessment, prescriptions }),
      });
      notify("Consultation notes and prescriptions saved.", "success");
      setLoading(true);
      await loadHistory(patientId);
    } catch (requestError) {
      notify(getApiErrorMessage(requestError), "error");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10"><AsyncStateBoundary state="loading" /></main>;
  if (error) return <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10"><AsyncStateBoundary state="error" message={error} /></main>;

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6 lg:py-14">
      <header className="mb-7">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-teal-800">Care history</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">Medical records</h1>
        <p className="mt-2 text-sm leading-6 text-slate-600">{user?.role === "operator" ? "Review the history of patients assigned to your doctor profile and save notes after completed consultations." : "Your appointment history, consultation notes, and prescriptions in one secure place."}</p>
      </header>

      {user?.role === "admin" && (
        <form className="mb-6 flex flex-wrap items-end gap-3" onSubmit={(event) => { event.preventDefault(); choosePatient(patientId.trim()); }}>
          <label className="min-w-64 flex-1 text-sm font-medium text-slate-700">Patient account ID<input className="field-control" onChange={(event) => setPatientId(event.target.value)} required value={patientId} /></label>
          <button className="rounded-xl bg-teal-800 px-5 py-3 text-sm font-semibold text-white hover:bg-teal-900" type="submit">Load authorized history</button>
        </form>
      )}

      {user?.role === "operator" && !history && (
        <section className="glass-surface rounded-2xl p-5">
          <h2 className="font-semibold text-slate-950">Patient appointment queue</h2>
          {patientIds.length ? <ul className="mt-4 divide-y divide-slate-200">{patientIds.map((id) => <li className="flex flex-wrap items-center justify-between gap-3 py-3" key={id}><span className="text-sm text-slate-700">Patient account · {id}</span><button className="rounded-lg border border-teal-200 px-3 py-2 text-sm font-semibold text-teal-900 hover:bg-teal-50" onClick={() => choosePatient(id)} type="button">View history</button></li>)}</ul> : <AsyncStateBoundary state="empty" message="Patient history becomes available when an appointment is assigned to your verified doctor profile." />}
        </section>
      )}

      {history && (
        <div className="grid gap-6 lg:grid-cols-[1.05fr_.95fr]">
          {history.patient && <section className="glass-surface rounded-2xl p-5 sm:p-6 lg:col-span-2"><h2 className="text-lg font-semibold text-slate-950">Patient details</h2><dl className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4"><div><dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">Name</dt><dd className="mt-1 text-sm font-medium text-slate-900">{history.patient.name}</dd></div><div><dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">Email</dt><dd className="mt-1 break-all text-sm font-medium text-slate-900">{history.patient.email}</dd></div><div><dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">Phone</dt><dd className="mt-1 text-sm font-medium text-slate-900">{history.patient.phone ?? "Not provided"}</dd></div><div><dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">Date of birth</dt><dd className="mt-1 text-sm font-medium text-slate-900">{history.patient.dateOfBirth ?? "Not provided"}</dd></div></dl></section>}
          <section className="glass-surface rounded-2xl p-5 sm:p-6">
            <h2 className="text-lg font-semibold text-slate-950">Appointment history</h2>
            {history.appointments.length ? <ul className="mt-4 space-y-3">{history.appointments.map((appointment) => {
              const doctor = populatedDoctor(appointment.doctor);
              const id = recordId(appointment);
              const completed = appointment.status === "completed";
              return <li className="rounded-xl border border-slate-200/80 bg-white/70 p-4" key={id}>
                <p className="font-semibold text-slate-900">{doctor ? `Dr. ${doctor.firstName} ${doctor.lastName}` : "Specialist consultation"}</p>
                <p className="mt-1 text-sm text-slate-600">{formatDateTime(appointment.startsAt)} · {appointment.status}</p>
                {appointment.reason && <p className="mt-2 text-sm leading-6 text-slate-600">{appointment.reason}</p>}
                {user?.role === "operator" && completed && <button className="mt-3 rounded-lg bg-teal-800 px-3 py-2 text-sm font-semibold text-white hover:bg-teal-900" onClick={() => openConsultation(appointment)} type="button">Add or update consultation record</button>}
              </li>;
            })}</ul> : <AsyncStateBoundary state="empty" message="No appointments were found for this account." />}
          </section>

          <section className="glass-surface rounded-2xl p-5 sm:p-6">
            {user?.role === "operator" ? (
              <>
                <h2 className="text-lg font-semibold text-slate-950">Consultation notes</h2>
                {appointmentToEdit ? <form className="mt-4 space-y-4" onSubmit={(event) => void saveConsultation(event)}>
                  <label className="block text-sm font-medium text-slate-700">Clinical notes<textarea className="field-control min-h-32 resize-y" maxLength={5000} onChange={(event) => setNotes(event.target.value)} required value={notes} /></label>
                  <label className="block text-sm font-medium text-slate-700">Assessment<textarea className="field-control min-h-20 resize-y" maxLength={2000} onChange={(event) => setAssessment(event.target.value)} value={assessment} /></label>
                  <div><h3 className="text-sm font-semibold text-slate-800">Digital prescriptions</h3>{prescriptions.map((item, index) => <div className="mt-3 grid gap-2 rounded-xl border border-slate-200 p-3" key={index}><input aria-label="Medicine" className="field-control" maxLength={120} onChange={(event) => setPrescriptions((all) => all.map((entry, itemIndex) => itemIndex === index ? { ...entry, medicine: event.target.value } : entry))} placeholder="Medicine" value={item.medicine} /><input aria-label="Prescription instructions" className="field-control" maxLength={500} onChange={(event) => setPrescriptions((all) => all.map((entry, itemIndex) => itemIndex === index ? { ...entry, instructions: event.target.value } : entry))} placeholder="Instructions" value={item.instructions} /><button className="justify-self-start text-xs font-semibold text-rose-700 hover:underline" onClick={() => setPrescriptions((all) => all.filter((_, itemIndex) => itemIndex !== index))} type="button">Remove</button></div>)}<button className="mt-3 rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-white" onClick={() => setPrescriptions((all) => [...all, { medicine: "", instructions: "" }])} type="button">Add prescription</button></div>
                  <button className="rounded-xl bg-teal-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-900 disabled:opacity-50" disabled={saving} type="submit">{saving ? "Saving…" : "Save clinical record"}</button>
                </form> : <AsyncStateBoundary state="empty" message="Select a completed appointment to write or update its clinical record." />}
              </>
            ) : (
              <>
                <h2 className="text-lg font-semibold text-slate-950">Consultation records</h2>
                {history.records.length ? <ul className="mt-4 space-y-4">{history.records.map((record) => {
                  const doctor = populatedDoctor(record.doctorId);
                  return <li className="rounded-xl border border-slate-200/80 bg-white/70 p-4" key={recordId(record)}>
                    <p className="font-semibold text-slate-900">{doctor ? `Dr. ${doctor.firstName} ${doctor.lastName}` : "CareSync clinician"}</p>
                    <p className="mt-1 text-xs text-slate-500">Updated {formatDateTime(record.updatedAt)}</p>
                    <button className="no-print mt-3 rounded-lg border border-teal-200 px-3 py-2 text-xs font-semibold text-teal-900 hover:bg-teal-50" onClick={() => downloadConsultationRecord(record, history.patient?.name ?? user?.name)} type="button">Download consultation record</button>
                    <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-700">{record.consultationNotes}</p>
                    {record.assessment && <p className="mt-3 text-sm text-slate-700"><strong>Assessment:</strong> {record.assessment}</p>}
                    {record.prescriptions.length > 0 && <div className="mt-4 border-t border-slate-200 pt-3"><h3 className="text-sm font-semibold text-slate-800">Prescriptions</h3><ul className="mt-2 space-y-2">{record.prescriptions.map((item, index) => <li className="text-sm text-slate-700" key={`${item.medicine}-${index}`}><strong>{item.medicine}</strong> — {item.instructions}</li>)}</ul></div>}
                  </li>;
                })}</ul> : <AsyncStateBoundary state="empty" message="Consultation notes and prescriptions will appear here after your care team records them." />}
              </>
            )}
          </section>
        </div>
      )}
    </main>
  );
}

export function MedicalRecords({ initialPatientId }: { initialPatientId?: string }) {
  return <ProtectedRoute allowedRoles={["user", "operator", "admin"]}><MedicalRecordsContent initialPatientId={initialPatientId} /></ProtectedRoute>;
}
