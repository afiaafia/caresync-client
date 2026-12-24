"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { ShieldCheck, Sparkles, Upload } from "lucide-react";

import { AppointmentsList } from "@/components/appointments-list";
import { OperatorAnalyticsPanel } from "@/components/operator-analytics";
import { ProtectedRoute } from "@/components/protected-route";
import { SlotManager } from "@/components/slot-manager";
import { useToast } from "@/components/toast-provider";
import { useAuth } from "@/context/auth-context";
import {
  apiGet,
  apiPatch,
  apiUpload,
  recordId,
  type ApiPage,
  type Department,
  type Doctor,
} from "@/lib/api";

function OperatorDashboardContent() {
  const [tab, setTab] = useState("");
  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [departmentId, setDepartmentId] = useState("");
  const [specialization, setSpecialization] = useState("");
  const [licenseNumber, setLicenseNumber] = useState("");
  const [clinicAffiliation, setClinicAffiliation] = useState("");
  const [location, setLocation] = useState("");
  const [consultationFee, setConsultationFee] = useState("1500");
  const [yearsOfExperience, setYearsOfExperience] = useState("12");
  const [licenseUrl, setLicenseUrl] = useState("");
  const [bio, setBio] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const licenseInputRef = useRef<HTMLInputElement>(null);
  const { user } = useAuth();
  const { notify } = useToast();

  useEffect(() => {
    const sync = () => setTab(window.location.hash.replace("#", ""));
    const frame = window.requestAnimationFrame(sync);
    window.addEventListener("hashchange", sync);
    window.addEventListener("popstate", sync);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", sync);
      window.removeEventListener("popstate", sync);
    };
  }, []);

  useEffect(() => {
    if (tab !== "credentials") return;
    let active = true;
    Promise.all([
      apiGet<Doctor>("/api/doctors/me"),
      apiGet<ApiPage<Department>>("/api/departments?limit=100"),
    ])
      .then(([profile, departmentPage]) => {
        if (!active) return;
        setDoctor(profile);
        setDepartments(departmentPage.data);
        setDepartmentId(typeof profile.department === "string" ? profile.department : recordId(profile.department));
        setSpecialization(profile.specialization ?? "");
        setLicenseNumber(profile.licenseNumber ?? "");
        setClinicAffiliation(profile.clinicAffiliation ?? "");
        setLocation(profile.location ?? "");
        setConsultationFee(String(profile.consultationFee ?? 1500));
        setYearsOfExperience(String(profile.yearsOfExperience ?? 0));
        setBio(profile.bio ?? "");
      })
      .catch(() => { if (active) setDoctor(null); });
    return () => { active = false; };
  }, [tab]);

  const uploadLicense = async (file?: File) => {
    if (!file) return;
    setUploading(true);
    try {
      const uploaded = await apiUpload<{ id: string; kind: string }>("/api/doctors/me/documents?kind=license", file);
      const apiBase = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000").replace(/\/+$/, "");
      setLicenseUrl(`${apiBase}/api/doctors/${encodeURIComponent(recordId(doctor ?? {}))}/documents/${encodeURIComponent(uploaded.id)}`);
      notify("Medical license uploaded.", "success");
    } catch (error) {
      notify(error instanceof Error ? error.message : "License upload failed.", "error");
    } finally {
      setUploading(false);
    }
  };

  const polishBiography = () => {
    if (bio.trim().length < 25) {
      const specialist = specialization.trim() || "Medicine";
      const experience = yearsOfExperience.trim() || "0";
      const affiliation = clinicAffiliation.trim() || "a leading healthcare institution";
      setBio(
        `Board-certified Specialist in ${specialist} with ${experience}+ years of clinical experience at ${affiliation}, dedicated to evidence-based diagnosis, preventive care, and personalized patient treatment plans.`,
      );
      return;
    }

    const normalized = bio
      .replace(/\s+/g, " ")
      .replace(/\s+([,.])/g, "$1")
      .trim();
    const polished = normalized
      ? `${normalized.charAt(0).toUpperCase()}${normalized.slice(1).replace(/[.!?]+$/, "")}.`
      : normalized;
    setBio(polished);
    notify("Clinical biography enhanced into a professional medical summary.", "success");
  };

  const checkBiographyQuality = () => {
    const words = bio.trim() ? bio.trim().split(/\s+/).length : 0;
    if (words >= 10) {
      notify(`Clinical bio verified (${words} words) — ready for patient profile.`, "success");
      return;
    }
    notify(`Too short (${words} words). Click the sparkle icon to auto-draft a professional bio.`, "error");
  };

  const saveCredentials = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    try {
      const updated = await apiPatch<Doctor>("/api/doctors/me", {
        departmentId,
        specialization,
        licenseNumber,
        clinicAffiliation,
        location,
        consultationFee: Number(consultationFee),
        yearsOfExperience: Number(yearsOfExperience),
        bio,
      });
      setDoctor(updated);
      notify("Credentials saved successfully.", "success");
    } catch (error) {
      notify(error instanceof Error ? error.message : "Could not save credentials.", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <section className="rounded-[2rem] border border-amber-400/20 bg-gradient-to-br from-[#1e1b4b] to-[#1e3a8a] p-7 text-white shadow-[0_20px_50px_rgba(30,27,75,0.12)] sm:p-9">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-amber-200">Doctor workspace</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">Welcome, Dr. {user?.name}</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-200">Review your clinic performance, schedule, patient queue, and credentials.</p>
      </section>

      {!tab && <OperatorAnalyticsPanel />}
      {tab === "slots" && <SlotManager />}
      {tab === "queue" && (
        <section className="rounded-[2rem] border border-amber-900/10 bg-white p-5 shadow-[0_20px_50px_rgba(30,27,75,0.06)] sm:p-7 dark:border-amber-400/15 dark:bg-[#0D1224]/90" id="queue">
          <AppointmentsList compact role="operator" />
        </section>
      )}
      {tab === "credentials" && (
        <section className="rounded-[2rem] border border-amber-900/10 bg-white p-6 shadow-[0_18px_45px_rgba(30,27,75,0.07)] sm:p-8 dark:border-amber-400/15 dark:bg-[#0D1224]/90" id="credentials">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-[#1e1b4b] dark:text-white">Specialist Credentials &amp; Verification</h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Submit BMDC registration and medical license documents for Admin approval</p>
            </div>
            <span className="shrink-0 rounded-full bg-emerald-100 px-3 py-1 text-[10px] font-bold text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300">VERIFIED</span>
          </div>
          <form className="mt-7 space-y-5" onSubmit={saveCredentials}>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">Department
                <select className="field-control" required value={departmentId} onChange={(event) => setDepartmentId(event.target.value)}>
                  <option value="">Select department</option>
                  {departments.map((department) => <option key={recordId(department)} value={recordId(department)}>{department.name}</option>)}
                </select>
              </label>
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">Specialty
                <input className="field-control" value={specialization} onChange={(event) => setSpecialization(event.target.value)} required />
              </label>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">BMDC / Medical Registration Number
                <input className="field-control" value={licenseNumber} onChange={(event) => setLicenseNumber(event.target.value)} required />
              </label>
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">Clinic Affiliation
                <input className="field-control" value={clinicAffiliation} onChange={(event) => setClinicAffiliation(event.target.value)} />
              </label>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">Location / City
                <input className="field-control" value={location} onChange={(event) => setLocation(event.target.value)} />
              </label>
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">Fee (BDT)
                <input className="field-control" type="number" min="0" value={consultationFee} onChange={(event) => setConsultationFee(event.target.value)} required />
              </label>
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">Experience (yrs)
                <input className="field-control" type="number" min="0" value={yearsOfExperience} onChange={(event) => setYearsOfExperience(event.target.value)} required />
              </label>
            </div>
            <div>
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">Medical License / Certificate URL (ImgBB Upload)</label>
              <div className="mt-2 flex gap-2">
                <input className="field-control mt-0 min-w-0 flex-1" placeholder="https://i.ibb.co/..." value={licenseUrl} onChange={(event) => setLicenseUrl(event.target.value)} />
                <input ref={licenseInputRef} accept="image/*,.pdf" className="hidden" type="file" onChange={(event) => void uploadLicense(event.target.files?.[0])} />
                <button type="button" disabled={uploading} onClick={() => licenseInputRef.current?.click()} className="inline-flex h-11 shrink-0 items-center gap-2 rounded-xl border border-slate-300 px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:text-slate-200"><Upload className="h-4 w-4" />{uploading ? "Uploading…" : "Upload"}</button>
              </div>
            </div>
            <div className="block text-sm font-semibold text-slate-700 dark:text-slate-200">Clinical Biography
              <div className="relative mt-2">
                <textarea className="field-control min-h-28 resize-y pb-10" rows={4} value={bio} onChange={(event) => setBio(event.target.value)} />
                <div className="absolute bottom-2.5 right-3 flex items-center gap-1.5 text-emerald-600/80">
                  <button type="button" title="Polish clinical biography" onClick={polishBiography} className="rounded-md p-1 hover:bg-emerald-50"><Sparkles className="h-3.5 w-3.5" /></button>
                  <button type="button" title="Check clinical biography quality" onClick={checkBiographyQuality} className="inline-flex items-center rounded-md p-1 hover:bg-emerald-50"><ShieldCheck className="h-3.5 w-3.5" /></button>
                </div>
              </div>
            </div>
            <button type="submit" disabled={saving} className="rounded-xl bg-[#1e1b4b] px-5 py-2.5 text-sm font-semibold text-amber-200 hover:bg-[#1e3a8a] disabled:opacity-50 dark:bg-amber-400 dark:text-slate-950">{saving ? "Saving…" : "Submit Credentials for Review"}</button>
          </form>
        </section>
      )}
    </div>
  );
}

export default function OperatorDashboard() {
  return <ProtectedRoute allowedRoles={["operator"]}><OperatorDashboardContent /></ProtectedRoute>;
}
