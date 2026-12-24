"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";

import { AppointmentsList } from "@/components/appointments-list";
import { AdminTransactionAudit } from "@/components/admin-transaction-audit";
import { AdminBookingsTable } from "@/components/admin-bookings-table";
import { MedicalDepartmentsTable } from "@/components/medical-departments-table";
import { DoctorVerificationTable } from "@/components/doctor-verification-table";
import { AdminAnalyticsView } from "@/components/admin-analytics-view";
import { SupportInbox, UserRoleManagement } from "@/components/admin-tools";
import { PaymentHistory } from "@/components/payment-history";
import { AsyncStateBoundary } from "@/components/async-state-boundary";
import { ProtectedRoute } from "@/components/protected-route";
import { useToast } from "@/components/toast-provider";
import { useAuth } from "@/context/auth-context";
import {
  apiGet,
  apiPatch,
  apiPost,
  apiUpload,
  recordId,
  type ApiPage,
  type Department,
  type Doctor,
} from "@/lib/api";
import { getApiErrorMessage } from "@/lib/auth-api";

function DoctorApplications() {
  const { notify } = useToast();
  const [applications, setApplications] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setApplications(await apiGet<Doctor[]>("/api/doctors/registrations/pending"));
      setError(null);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    apiGet<Doctor[]>("/api/doctors/registrations/pending")
      .then((result) => {
        if (active) {
          setApplications(result);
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

  const decide = async (doctor: Doctor, action: "approve" | "reject") => {
    const id = recordId(doctor);
    setBusyId(id);
    try {
      await apiPost(`/api/doctors/registrations/${encodeURIComponent(id)}/${action}`, {});
      notify(`Doctor application ${action === "approve" ? "approved" : "rejected"}.`, "success");
      await load();
    } catch (requestError) {
      notify(getApiErrorMessage(requestError), "error");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section className="rounded-[2rem] border border-amber-900/10 bg-white p-5 shadow-[0_20px_50px_rgba(30,27,75,0.06)] sm:p-7 dark:border-amber-400/15 dark:bg-[#0D1224]/90" id="approvals">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><p className="text-xs font-bold uppercase tracking-[0.15em] text-teal-800">Credential review</p><h2 className="mt-2 text-xl font-semibold text-slate-950">Doctor applications</h2></div>
        <button className="text-sm font-semibold text-teal-800 hover:underline" onClick={() => void load()} type="button">Refresh list</button>
      </div>
      <div className="mt-5">
        {loading ? <AsyncStateBoundary state="loading" /> : error ? <AsyncStateBoundary state="error" message={error} /> : applications.length ? (
          <ul className="space-y-3">
            {applications.map((doctor) => {
              const id = recordId(doctor);
              return (
                <li className="rounded-xl border border-slate-200 p-4" key={id}>
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="min-w-0">
                      <h3 className="font-semibold text-slate-950">{doctor.firstName} {doctor.lastName}</h3>
                      <p className="mt-1 text-sm text-teal-800">{doctor.specialization}</p>
                      <p className="mt-2 text-sm text-slate-600">{doctor.email ?? "Email not available"} · License {doctor.licenseNumber ?? "not available"}</p>
                      <p className="mt-1 text-sm text-slate-600">{doctor.yearsOfExperience} years experience · consultation {doctor.consultationFee}</p>
                      {doctor.bio && <p className="mt-3 text-sm leading-6 text-slate-600">{doctor.bio}</p>}
                      {doctor.documents?.length ? <div className="mt-4"><p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Private verification documents</p><ul className="mt-2 flex flex-wrap gap-2">{doctor.documents.map((document) => <li key={document._id}><a className="inline-flex rounded-lg border border-teal-200 px-3 py-2 text-xs font-semibold text-teal-900 hover:bg-teal-50" href={`${(process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000").replace(/\/+$/, "")}/api/doctors/${encodeURIComponent(id)}/documents/${encodeURIComponent(document._id)}`} rel="noreferrer" target="_blank">{document.kind}: {document.originalName}</a></li>)}</ul></div> : <p className="mt-3 text-sm font-medium text-amber-800">No verification documents uploaded yet.</p>}
                    </div>
                    <div className="flex gap-2">
                      <button className="rounded-lg bg-teal-700 px-3 py-2 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-50" disabled={busyId !== null || !doctor.documents?.some((document) => document.kind === "license")} onClick={() => void decide(doctor, "approve")} title={doctor.documents?.some((document) => document.kind === "license") ? undefined : "Upload a license document before approval"} type="button">{busyId === id ? "Updating…" : "Approve"}</button>
                      <button className="rounded-lg border border-rose-200 px-3 py-2 text-sm font-semibold text-rose-800 hover:bg-rose-50 disabled:opacity-50" disabled={busyId !== null} onClick={() => void decide(doctor, "reject")} type="button">Reject</button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : <AsyncStateBoundary state="empty" message="There are no doctor applications awaiting review." />}
      </div>
    </section>
  );
}

function DepartmentManager() {
  const { notify } = useToast();
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [uploadingImageId, setUploadingImageId] = useState<string | null>(null);
  const [imageUploadProgress, setImageUploadProgress] = useState(0);

  const load = useCallback(async () => {
    try {
      const result = await apiGet<ApiPage<Department>>("/api/departments/admin?limit=100");
      setDepartments(result.data);
      setError(null);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    apiGet<ApiPage<Department>>("/api/departments/admin?limit=100")
      .then((result) => {
        if (active) {
          setDepartments(result.data);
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

  const createDepartment = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    try {
      await apiPost<Department>("/api/departments", {
        name: name.trim(),
        slug: slug.trim().toLowerCase(),
        description: description.trim(),
      });
      notify("Department created.", "success");
      setName("");
      setSlug("");
      setDescription("");
      await load();
    } catch (requestError) {
      notify(getApiErrorMessage(requestError), "error");
    } finally {
      setSaving(false);
    }
  };

  const toggleDepartment = async (department: Department) => {
    const id = recordId(department);
    setBusyId(id);
    try {
      await apiPatch<Department>(`/api/departments/${encodeURIComponent(id)}`, { isActive: !department.isActive });
      notify(`Department ${department.isActive ? "deactivated" : "activated"}.`, "success");
      await load();
    } catch (requestError) {
      notify(getApiErrorMessage(requestError), "error");
    } finally {
      setBusyId(null);
    }
  };

  const uploadDepartmentImage = async (
    department: Department,
    file: File | undefined,
  ) => {
    if (!file) return;
    const id = recordId(department);
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      notify("Choose a JPEG, PNG, or WebP image.", "error");
      return;
    }
    if (!file.size || file.size > 5 * 1024 * 1024) {
      notify("Choose an image between 1 byte and 5 MB.", "error");
      return;
    }

    setUploadingImageId(id);
    setImageUploadProgress(0);
    try {
      const updated = await apiUpload<Department>(
        `/api/departments/${encodeURIComponent(id)}/image`,
        file,
        setImageUploadProgress,
      );
      setDepartments((current) =>
        current.map((item) => recordId(item) === id ? updated : item),
      );
      notify("Department image uploaded to ImgBB.", "success");
    } catch (requestError) {
      notify(getApiErrorMessage(requestError), "error");
    } finally {
      setUploadingImageId(null);
    }
  };

  return (
    <section className="rounded-[2rem] border border-amber-900/10 bg-white p-5 shadow-[0_20px_50px_rgba(30,27,75,0.06)] sm:p-7 dark:border-amber-400/15 dark:bg-[#0D1224]/90" id="departments">
      <div><p className="text-xs font-bold uppercase tracking-[0.15em] text-teal-800">Directory configuration</p><h2 className="mt-2 text-xl font-semibold text-slate-950">Departments</h2></div>
      <form className="mt-5 grid gap-3 rounded-xl bg-slate-50 p-4 sm:grid-cols-3" onSubmit={(event) => void createDepartment(event)}>
        <label className="text-sm font-medium text-slate-700">Name<input className="field-control" maxLength={100} minLength={2} onChange={(event) => setName(event.target.value)} required value={name} /></label>
        <label className="text-sm font-medium text-slate-700">URL slug<input className="field-control" maxLength={100} onChange={(event) => setSlug(event.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"))} pattern="[a-z0-9]+(?:-[a-z0-9]+)*" required value={slug} /></label>
        <label className="text-sm font-medium text-slate-700">Description<input className="field-control" maxLength={500} onChange={(event) => setDescription(event.target.value)} value={description} /></label>
        <button className="rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-50 sm:col-span-3 sm:justify-self-start" disabled={saving} type="submit">{saving ? "Creating…" : "Add department"}</button>
      </form>
      <div className="mt-5">
        {loading ? <AsyncStateBoundary state="loading" /> : error ? <AsyncStateBoundary state="error" message={error} /> : departments.length ? (
          <ul className="divide-y divide-slate-100">
            {departments.map((department) => (
              <li className="flex flex-wrap items-center justify-between gap-3 py-4" key={recordId(department)}>
                <div className="flex min-w-0 items-center gap-3">
                  {department.imageUrl ? <span aria-label={`${department.name} service photo`} className="size-16 shrink-0 rounded-xl border border-slate-200 bg-cover bg-center" role="img" style={{ backgroundImage: `url(${JSON.stringify(department.imageUrl)})` }} /> : <span aria-hidden="true" className="flex size-16 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-xs font-semibold text-teal-800">No photo</span>}
                  <div><p className="font-semibold text-slate-900">{department.name}</p><p className="mt-1 text-xs text-slate-500">{department.slug} · {department.isActive ? "Active" : "Inactive"}</p></div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <label className="cursor-pointer rounded-lg border border-teal-200 px-3 py-2 text-sm font-semibold text-teal-900 hover:bg-teal-50">
                    {uploadingImageId === recordId(department) ? `Uploading ${imageUploadProgress}%` : department.imageUrl ? "Replace photo" : "Upload photo"}
                    <input accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={uploadingImageId !== null} onChange={(event) => {
                      void uploadDepartmentImage(department, event.target.files?.[0]);
                      event.currentTarget.value = "";
                    }} type="file" />
                  </label>
                  {uploadingImageId === recordId(department) && <progress aria-label={`Uploading ${department.name} image`} className="h-2 w-20 accent-teal-700" max={100} value={imageUploadProgress} />}
                  <button className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50" disabled={busyId !== null || uploadingImageId !== null} onClick={() => void toggleDepartment(department)} type="button">{busyId === recordId(department) ? "Updating…" : department.isActive ? "Deactivate" : "Activate"}</button>
                </div>
              </li>
            ))}
          </ul>
        ) : <AsyncStateBoundary state="empty" message="No departments have been configured yet." />}
      </div>
    </section>
  );
}

function AdminDashboardContent() {
  const [tab, setTab] = useState("");
  useEffect(() => {
    const sync = () => setTab(window.location.hash.replace("#", ""));
    sync();
    window.addEventListener("hashchange", sync);
    window.addEventListener("popstate", sync);
    return () => {
      window.removeEventListener("hashchange", sync);
      window.removeEventListener("popstate", sync);
    };
  }, []);
  const { user } = useAuth();
  return (
    <div className="space-y-6">
      {!tab && <AdminAnalyticsView />}
      {tab === "users" && <UserRoleManagement />}
      {tab === "approvals" && <DoctorVerificationTable />}
      {tab === "departments" && <MedicalDepartmentsTable />}
      {tab === "bookings" && (
        <section className="rounded-[2rem] border border-amber-900/10 bg-white p-5 shadow-[0_20px_50px_rgba(30,27,75,0.06)] sm:p-7 dark:border-amber-400/15 dark:bg-[#0D1224]/90">
          <AdminBookingsTable />
        </section>
      )}
      {tab === "transactions" && (
        <div className="space-y-6">
          <AdminTransactionAudit />
          <SupportInbox />
        </div>
      )}
    </div>
  );
}

export default function AdminDashboard() {
  return <ProtectedRoute allowedRoles={["admin"]}><AdminDashboardContent /></ProtectedRoute>;
}
