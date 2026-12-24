"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Pencil, Plus, Search, Trash2, Upload, X } from "lucide-react";
import { AsyncStateBoundary } from "@/components/async-state-boundary";
import { useToast } from "@/components/toast-provider";
import { apiGet, apiPatch, apiPost, apiUpload, recordId, type ApiPage, type Department, type Doctor } from "@/lib/api";
import { getApiErrorMessage } from "@/lib/auth-api";

export function MedicalDepartmentsTable() {
  const { notify } = useToast();
  const [departments, setDepartments] = useState<Department[]>([]);
  const [doctorCounts, setDoctorCounts] = useState<Record<string, number>>({});
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingDept, setEditingDept] = useState<Department | null>(null);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [uploadingId, setUploadingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const [deptRes, docRes] = await Promise.all([
        apiGet<ApiPage<Department>>("/api/departments/admin?limit=100"),
        apiGet<ApiPage<Doctor>>("/api/doctors?limit=100").catch(() => ({ data: [] })),
      ]);
      setDepartments(deptRes.data ?? []);
      const counts: Record<string, number> = {};
      for (const doc of docRes.data ?? []) {
        if (typeof doc.department === "object" && doc.department) {
          const dId = recordId(doc.department);
          if (dId) counts[dId] = (counts[dId] ?? 0) + 1;
          if (doc.department.name) counts[doc.department.name.toLowerCase()] = (counts[doc.department.name.toLowerCase()] ?? 0) + 1;
        } else if (doc.department) {
          const k = String(doc.department);
          counts[k] = (counts[k] ?? 0) + 1;
        }
      }
      setDoctorCounts(counts);
      setError(null);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const openCreate = () => {
    setEditingDept(null);
    setName("");
    setSlug("");
    setDescription("");
    setModalOpen(true);
  };

  const openEdit = (dept: Department) => {
    setEditingDept(dept);
    setName(dept.name);
    setSlug(dept.slug);
    setDescription(dept.description ?? "");
    setModalOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const cleanSlug = (slug.trim() || name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-")).replace(/^-|-$/g, "");
      if (editingDept) {
        await apiPatch(`/api/departments/${encodeURIComponent(recordId(editingDept))}`, { name: name.trim(), slug: cleanSlug, description: description.trim() });
        notify("Department updated.", "success");
      } else {
        await apiPost("/api/departments", { name: name.trim(), slug: cleanSlug, description: description.trim() });
        notify("Department created.", "success");
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      notify(getApiErrorMessage(err), "error");
    } finally {
      setSaving(false);
    }
  };

  const toggleDept = async (dept: Department) => {
    const id = recordId(dept);
    setBusyId(id);
    try {
      await apiPatch(`/api/departments/${encodeURIComponent(id)}`, { isActive: !dept.isActive });
      notify(dept.isActive ? "Department deactivated." : "Department activated.", "success");
      await load();
    } catch (err) {
      notify(getApiErrorMessage(err), "error");
    } finally {
      setBusyId(null);
    }
  };

  const uploadImg = async (dept: Department, file?: File) => {
    if (!file) return;
    const id = recordId(dept);
    setUploadingId(id);
    try {
      await apiUpload(`/api/departments/${encodeURIComponent(id)}/image`, file, () => {});
      notify("Department photo uploaded.", "success");
      await load();
    } catch (err) {
      notify(getApiErrorMessage(err), "error");
    } finally {
      setUploadingId(null);
    }
  };

  const q = query.trim().toLowerCase();
  const filtered = q ? departments.filter((d) => `${d.name} ${d.description ?? ""} ${d.slug}`.toLowerCase().includes(q)) : departments;

  return (
    <section className="rounded-[2rem] border border-white/60 bg-white/85 p-5 shadow-[0_24px_60px_rgba(30,27,75,0.07)] backdrop-blur-xl sm:p-7 dark:border-amber-400/20 dark:bg-[#0D1224]/85" id="departments">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#1e1b4b] dark:text-amber-300">Medical Departments</h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Manage clinical specialties and platform categories</p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative w-52 sm:w-60">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input className="field-control mt-0 pl-8 text-xs" placeholder="Filter departments..." value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
          <button type="button" onClick={openCreate} className="inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-teal-700 px-4 text-xs font-semibold text-white shadow-sm transition hover:bg-teal-800">
            <Plus className="h-3.5 w-3.5" /> Add Department
          </button>
        </div>
      </div>

      <div className="mt-5">
        {loading ? <AsyncStateBoundary state="loading" /> : error ? <AsyncStateBoundary state="error" message={error} /> : filtered.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[740px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:border-slate-800">
                  <th className="py-3 pl-2 pr-3">Department Name</th>
                  <th className="py-3 pr-3">Description</th>
                  <th className="py-3 pr-3">Specialists</th>
                  <th className="py-3 pr-3">Status</th>
                  <th className="py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {filtered.map((dept) => {
                  const id = recordId(dept);
                  const count = doctorCounts[id] ?? doctorCounts[dept.name.toLowerCase()] ?? 0;
                  return (
                    <tr key={id} className="transition-colors duration-200 hover:bg-slate-50/70 dark:hover:bg-slate-900/40">
                      <td className="py-4 pl-2 pr-3"><div className="flex items-center gap-3">{dept.imageUrl ? <img alt={dept.name} src={dept.imageUrl} referrerPolicy="no-referrer" className="size-10 shrink-0 rounded-xl border border-slate-200 object-cover shadow-2xs transition-transform duration-300 hover:scale-110 dark:border-slate-700" /> : <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-xs font-bold text-teal-800 dark:bg-slate-800 dark:text-amber-300">{dept.name.slice(0, 2).toUpperCase()}</span>}<span className="font-semibold text-slate-900 dark:text-white">{dept.name}</span></div></td>
                      <td className="max-w-md py-4 pr-3 text-xs text-slate-500 dark:text-slate-400">{dept.description || "Clinical specialty department"}</td>
                      <td className="py-4 pr-3 text-xs font-semibold text-slate-700 dark:text-slate-300">{count} Doctors</td>
                      <td className="py-4 pr-3">
                        <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${dept.isActive ? "border border-emerald-200/80 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300" : "bg-slate-100 text-slate-500"}`}>
                          {dept.isActive ? "ACTIVE" : "INACTIVE"}
                        </span>
                      </td>
                      <td className="py-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <label title="Upload department photo" className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 shadow-2xs transition hover:-translate-y-0.5 hover:border-teal-400 hover:text-teal-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
                            <Upload className="h-3.5 w-3.5" />
                            <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" disabled={uploadingId !== null} onChange={(e) => { void uploadImg(dept, e.target.files?.[0]); e.currentTarget.value = ""; }} />
                          </label>
                          <button type="button" title="Edit department" onClick={() => openEdit(dept)} className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 shadow-2xs transition hover:-translate-y-0.5 hover:border-amber-400 hover:text-[#1e1b4b] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button type="button" title={dept.isActive ? "Deactivate department" : "Activate department"} disabled={busyId !== null} onClick={() => void toggleDept(dept)} className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-rose-600 shadow-2xs transition hover:-translate-y-0.5 hover:border-rose-300 hover:bg-rose-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900">
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 text-xs text-slate-500 dark:border-slate-800">
              <span>Items per page: <strong className="text-slate-700 dark:text-slate-200">10</strong> · Total: <strong className="text-slate-700 dark:text-slate-200">{filtered.length}</strong></span>
              <div className="inline-flex items-center gap-1.5">
                <span className="rounded-lg border border-slate-200 px-2.5 py-1 text-slate-400">Previous</span>
                <span className="rounded-lg bg-teal-700 px-2.5 py-1 font-semibold text-white">1</span>
                <span className="rounded-lg border border-slate-200 px-2.5 py-1 text-slate-400">Next</span>
              </div>
            </div>
          </div>
        ) : <AsyncStateBoundary state="empty" message="No matching departments found." />}
      </div>

      {modalOpen && (
        <div onClick={() => setModalOpen(false)} className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-xs">
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-md rounded-3xl border border-amber-400/20 bg-white p-6 shadow-2xl dark:bg-[#0D1224]">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#1e1b4b] dark:text-white">{editingDept ? "Edit Department" : "Add Medical Department"}</h3>
              <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"><X className="h-4 w-4" /></button>
            </div>
            <form onSubmit={(e) => void handleSubmit(e)} className="mt-4 space-y-3.5">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">Department Name
                <input className="field-control" required minLength={2} maxLength={100} value={name} onChange={(e) => { setName(e.target.value); if (!editingDept) setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")); }} placeholder="e.g. Cardiology" />
              </label>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">URL Slug
                <input className="field-control font-mono text-xs" required maxLength={100} value={slug} onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"))} placeholder="cardiology" />
              </label>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">Description
                <textarea className="field-control min-h-20" rows={3} maxLength={500} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Clinical scope and treatments..." />
              </label>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50">Cancel</button>
                <button type="submit" disabled={saving} className="rounded-xl bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800 disabled:opacity-50">{saving ? "Saving…" : editingDept ? "Save Changes" : "Create Department"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
