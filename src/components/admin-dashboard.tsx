"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";

import { AppointmentsList } from "@/components/appointments-list";
import { AsyncStateBoundary } from "@/components/async-state-boundary";
import { ProtectedRoute } from "@/components/protected-route";
import { useToast } from "@/components/toast-provider";
import { useAuth } from "@/context/auth-context";
import {
  apiGet,
  apiPatch,
  apiPost,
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
    <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7" id="applications">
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
                    </div>
                    <div className="flex gap-2">
                      <button className="rounded-lg bg-teal-700 px-3 py-2 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-50" disabled={busyId !== null} onClick={() => void decide(doctor, "approve")} type="button">{busyId === id ? "Updating…" : "Approve"}</button>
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

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7" id="departments">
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
                <div><p className="font-semibold text-slate-900">{department.name}</p><p className="mt-1 text-xs text-slate-500">{department.slug} · {department.isActive ? "Active" : "Inactive"}</p></div>
                <button className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50" disabled={busyId !== null} onClick={() => void toggleDepartment(department)} type="button">{busyId === recordId(department) ? "Updating…" : department.isActive ? "Deactivate" : "Activate"}</button>
              </li>
            ))}
          </ul>
        ) : <AsyncStateBoundary state="empty" message="No departments have been configured yet." />}
      </div>
    </section>
  );
}

function AdminDashboardContent() {
  const { user } = useAuth();
  return (
    <div className="space-y-6">
      <section className="rounded-3xl bg-gradient-to-br from-slate-950 to-indigo-950 p-7 text-white sm:p-9">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-indigo-200">Administration</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">Welcome, {user?.name}</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-200">Review doctor credentials and manage the departments used by the specialist directory.</p>
      </section>
      <DoctorApplications />
      <DepartmentManager />
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
        <AppointmentsList compact role="admin" />
      </section>
      <section className="rounded-2xl border border-amber-200 bg-amber-50 p-6">
        <h2 className="font-semibold text-amber-950">Additional administration tools are unavailable</h2>
        <p className="mt-2 text-sm leading-6 text-amber-900">The current API does not expose user listing or role management, global analytics, or transaction records. This dashboard does not display fabricated totals.</p>
      </section>
    </div>
  );
}

export default function AdminDashboard() {
  return <ProtectedRoute allowedRoles={["admin"]}><AdminDashboardContent /></ProtectedRoute>;
}
