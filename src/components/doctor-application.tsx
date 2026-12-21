"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";

import { AsyncStateBoundary } from "@/components/async-state-boundary";
import { ProtectedRoute } from "@/components/protected-route";
import { useToast } from "@/components/toast-provider";
import { apiGet, apiPost, apiUpload, type ApiPage, type Department, recordId } from "@/lib/api";
import { getApiErrorMessage } from "@/lib/auth-api";

function DoctorApplicationForm() {
  const { notify } = useToast();
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [licenseDocument, setLicenseDocument] = useState<File | null>(null);
  const [documentError, setDocumentError] = useState<string | null>(null);
  const [uploadingDocument, setUploadingDocument] = useState(false);
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    phone: "",
    licenseNumber: "",
    specialization: "",
    professionalTitle: "",
    qualifications: "",
    departmentId: "",
    yearsOfExperience: "0",
    consultationFee: "",
    consultationModes: ["in_person"] as ("online" | "in_person")[],
    clinicAffiliation: "",
    languages: "",
    bio: "",
    location: "",
  });

  useEffect(() => {
    const controller = new AbortController();
    apiGet<ApiPage<Department>>("/api/departments?limit=100", controller.signal)
      .then((result) => setDepartments(result.data))
      .catch((requestError: unknown) => {
        if (!controller.signal.aborted) setLoadError(getApiErrorMessage(requestError));
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, []);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form.consultationModes.length) {
      notify("Select at least one consultation mode.", "error");
      return;
    }
    setSubmitting(true);
    try {
      await apiPost<{ id: string; registrationStatus: string }>("/api/doctors/registrations", {
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        phone: form.phone.trim(),
        licenseNumber: form.licenseNumber.trim(),
        specialization: form.specialization.trim(),
        professionalTitle: form.professionalTitle.trim(),
        qualifications: form.qualifications.split("\n").map((item) => item.trim()).filter(Boolean),
        departmentId: form.departmentId,
        yearsOfExperience: Number(form.yearsOfExperience),
        consultationFee: Number(form.consultationFee),
        consultationModes: form.consultationModes,
        clinicAffiliation: form.clinicAffiliation.trim(),
        languages: form.languages.split("\n").map((item) => item.trim()).filter(Boolean),
        bio: form.bio.trim(),
        location: form.location.trim(),
      });
      setSubmitted(true);
      try {
        await uploadVerificationDocument(licenseDocument);
        notify("Your application and license document were submitted for review.", "success");
      } catch (uploadError) {
        const message = getApiErrorMessage(uploadError);
        setDocumentError(message);
        notify(`Application submitted, but the verification document could not be uploaded: ${message}`, "error");
      }
    } catch (requestError) {
      notify(getApiErrorMessage(requestError), "error");
    } finally {
      setSubmitting(false);
    }
  };

  const uploadVerificationDocument = async (file: File | null) => {
    if (!file) throw new Error("Choose a license document before uploading.");
    setUploadingDocument(true);
    try {
      await apiUpload(
        "/api/doctors/me/documents?kind=license",
        file,
      );
      setDocumentError(null);
    } finally {
      setUploadingDocument(false);
    }
  };

  const retryDocumentUpload = async () => {
    try {
      await uploadVerificationDocument(licenseDocument);
      notify("Verification document uploaded.", "success");
    } catch (uploadError) {
      const message = getApiErrorMessage(uploadError);
      setDocumentError(message);
      notify(message, "error");
    }
  };

  if (loading) return <div className="mx-auto max-w-3xl px-4 py-12"><AsyncStateBoundary state="loading" /></div>;
  if (loadError) return <div className="mx-auto max-w-3xl px-4 py-12"><AsyncStateBoundary state="error" message={loadError} /></div>;

  if (submitted) {
    return (
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-16 sm:px-6">
        <section className="rounded-3xl border border-emerald-200 bg-white p-8 text-center shadow-sm sm:p-12">
          <span aria-hidden="true" className="mx-auto flex size-14 items-center justify-center rounded-full bg-emerald-50 text-2xl text-emerald-800">✓</span>
          <h1 className="mt-5 text-2xl font-semibold text-slate-950">Application submitted</h1>
          <p className="mt-3 text-sm leading-6 text-slate-600">An administrator will review your credentials. Your account remains a patient account until a CareSync administrator approves your application.</p>
          {documentError && <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-left"><p className="text-sm text-amber-950">The application is saved, but the license document still needs to be uploaded: {documentError}</p><label className="mt-3 block text-sm font-medium text-slate-700">License document<input accept="application/pdf,image/jpeg,image/png" className="field-control" onChange={(event) => setLicenseDocument(event.target.files?.[0] ?? null)} type="file" /></label><button className="mt-3 rounded-lg bg-teal-800 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50" disabled={uploadingDocument || !licenseDocument} onClick={() => void retryDocumentUpload()} type="button">{uploadingDocument ? "Uploading…" : "Retry document upload"}</button></div>}
          <Link className="mt-6 inline-flex rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white hover:bg-teal-800" href="/dashboard/patient">Return to dashboard</Link>
        </section>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <Link className="text-sm font-semibold text-teal-800 hover:underline" href="/dashboard/patient">← Patient dashboard</Link>
      <div className="mt-5 max-w-2xl">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-teal-800">Specialist onboarding</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">Apply to join CareSync</h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">Public sign-up creates a patient account. Doctor access is granted only after an administrator reviews and approves your application.</p>
      </div>
      <form className="mt-7 grid gap-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:grid-cols-2 sm:p-8" onSubmit={(event) => void submit(event)}>
        <label className="text-sm font-medium text-slate-700">First name<input className="field-control" maxLength={80} minLength={2} onChange={(event) => setForm({ ...form, firstName: event.target.value })} required value={form.firstName} /></label>
        <label className="text-sm font-medium text-slate-700">Last name<input className="field-control" maxLength={80} minLength={2} onChange={(event) => setForm({ ...form, lastName: event.target.value })} required value={form.lastName} /></label>
        <label className="text-sm font-medium text-slate-700">Professional phone<input className="field-control" maxLength={32} minLength={5} onChange={(event) => setForm({ ...form, phone: event.target.value })} required value={form.phone} /></label>
        <label className="text-sm font-medium text-slate-700">License number<input className="field-control" maxLength={64} onChange={(event) => setForm({ ...form, licenseNumber: event.target.value })} required value={form.licenseNumber} /></label>
        <label className="text-sm font-medium text-slate-700">Specialization<input className="field-control" maxLength={120} minLength={2} onChange={(event) => setForm({ ...form, specialization: event.target.value })} required value={form.specialization} /></label>
        <label className="text-sm font-medium text-slate-700">Professional title<input className="field-control" maxLength={120} minLength={2} onChange={(event) => setForm({ ...form, professionalTitle: event.target.value })} placeholder="Consultant Cardiologist" required value={form.professionalTitle} /></label>
        <label className="text-sm font-medium text-slate-700">Department<select className="field-control" onChange={(event) => setForm({ ...form, departmentId: event.target.value })} required value={form.departmentId}><option value="">Select a department</option>{departments.map((item) => <option key={recordId(item)} value={recordId(item)}>{item.name}</option>)}</select></label>
        <label className="text-sm font-medium text-slate-700">Years of experience<input className="field-control" max="80" min="0" onChange={(event) => setForm({ ...form, yearsOfExperience: event.target.value })} required type="number" value={form.yearsOfExperience} /></label>
        <label className="text-sm font-medium text-slate-700">Consultation fee<input className="field-control" min="0" onChange={(event) => setForm({ ...form, consultationFee: event.target.value })} required step="0.01" type="number" value={form.consultationFee} /></label>
        <label className="text-sm font-medium text-slate-700 sm:col-span-2">Qualifications and degrees <span className="font-normal text-slate-500">(one per line)</span><textarea className="field-control min-h-24 resize-y" maxLength={1500} onChange={(event) => setForm({ ...form, qualifications: event.target.value })} required value={form.qualifications} /></label>
        <fieldset className="sm:col-span-2">
          <legend className="text-sm font-medium text-slate-700">Consultation modes</legend>
          <div className="mt-2 flex flex-wrap gap-4">
            {(["online", "in_person"] as const).map((mode) => (
              <label className="inline-flex items-center gap-2 text-sm text-slate-700" key={mode}>
                <input checked={form.consultationModes.includes(mode)} onChange={(event) => setForm({
                  ...form,
                  consultationModes: event.target.checked
                    ? [...new Set([...form.consultationModes, mode])]
                    : form.consultationModes.filter((item) => item !== mode),
                })} type="checkbox" />
                {mode === "online" ? "Online" : "In person"}
              </label>
            ))}
          </div>
        </fieldset>
        <label className="text-sm font-medium text-slate-700">Clinic / hospital affiliation<input className="field-control" maxLength={180} onChange={(event) => setForm({ ...form, clinicAffiliation: event.target.value })} value={form.clinicAffiliation} /></label>
        <label className="text-sm font-medium text-slate-700">Languages <span className="font-normal text-slate-500">(one per line)</span><textarea className="field-control min-h-20 resize-y" maxLength={500} onChange={(event) => setForm({ ...form, languages: event.target.value })} value={form.languages} /></label>
        <label className="text-sm font-medium text-slate-700 sm:col-span-2">Practice location<input className="field-control" maxLength={200} onChange={(event) => setForm({ ...form, location: event.target.value })} value={form.location} /></label>
        <label className="text-sm font-medium text-slate-700 sm:col-span-2">Professional bio<textarea className="field-control min-h-28 resize-y" maxLength={1000} onChange={(event) => setForm({ ...form, bio: event.target.value })} value={form.bio} /></label>
        <label className="text-sm font-medium text-slate-700 sm:col-span-2">Medical license document<input accept="application/pdf,image/jpeg,image/png" className="field-control" onChange={(event) => setLicenseDocument(event.target.files?.[0] ?? null)} required type="file" /><span className="mt-1 block text-xs text-slate-500">PDF, JPEG or PNG; maximum 5 MB. Only you and CareSync administrators can view this document.</span></label>
        <div className="sm:col-span-2">
          <button className="rounded-xl bg-teal-700 px-6 py-3 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-50" disabled={submitting || departments.length === 0} type="submit">{submitting ? "Submitting…" : "Submit for review"}</button>
          {departments.length === 0 && <p className="mt-3 text-sm text-amber-800">No departments are currently open for applications.</p>}
        </div>
      </form>
    </main>
  );
}

export default function DoctorApplicationPage() {
  return (
    <ProtectedRoute allowedRoles={["user"]}>
      <DoctorApplicationForm />
    </ProtectedRoute>
  );
}
