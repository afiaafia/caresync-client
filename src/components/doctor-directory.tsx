"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";

import { AsyncStateBoundary } from "@/components/async-state-boundary";
import { DoctorCard } from "@/components/doctor-card";
import { apiGet, type ApiPage, type Department, type Doctor, recordId } from "@/lib/api";
import { getApiErrorMessage } from "@/lib/auth-api";
import { MotionSection } from "@/components/motion-primitives";

export interface DoctorFilters {
  q?: string;
  department?: string;
  location?: string;
  saved?: string;
}

export function DoctorDirectory({ initialFilters }: { initialFilters: DoctorFilters }) {
  const [query, setQuery] = useState(initialFilters.q ?? "");
  const [department, setDepartment] = useState(initialFilters.department ?? "");
  const [location, setLocation] = useState(initialFilters.location ?? "");
  const [minFee, setMinFee] = useState("");
  const [maxFee, setMaxFee] = useState("");
  const [applied, setApplied] = useState({
    query: initialFilters.q ?? "",
    department: initialFilters.department ?? "",
    location: initialFilters.location ?? "",
    minFee: "",
    maxFee: "",
  });
  const [sort, setSort] = useState("name_asc");
  const [page, setPage] = useState(1);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const savedOnly = initialFilters.saved === "1";
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const visibleDoctors = useMemo(() => {
    if (!savedOnly) return doctors;
    return doctors.filter((doctor) => savedIds.includes(recordId(doctor)));
  }, [doctors, savedIds, savedOnly]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [pages, setPages] = useState(0);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const refreshSavedIds = () => {
      try {
        const stored = JSON.parse(window.localStorage.getItem("caresync-saved-doctors") ?? "[]");
        setSavedIds(Array.isArray(stored) ? stored.filter((id): id is string => typeof id === "string") : []);
      } catch {
        setSavedIds([]);
      }
    };
    refreshSavedIds();
    window.addEventListener("saved-doctors-change", refreshSavedIds);
    window.addEventListener("storage", refreshSavedIds);
    return () => {
      window.removeEventListener("saved-doctors-change", refreshSavedIds);
      window.removeEventListener("storage", refreshSavedIds);
    };
  }, []);

  const params = useMemo(() => {
    const search = new URLSearchParams({ page: String(page), limit: savedOnly ? "100" : "12", sort });
    if (applied.query.trim()) search.set("q", applied.query.trim());
    if (applied.department) search.set("department", applied.department);
    if (applied.location.trim()) search.set("location", applied.location.trim());
    if (applied.minFee !== "") search.set("minFee", applied.minFee);
    if (applied.maxFee !== "") search.set("maxFee", applied.maxFee);
    return search.toString();
  }, [applied, page, sort, savedOnly]);

  useEffect(() => {
    let active = true;
    apiGet<ApiPage<Department>>("/api/departments?limit=100")
      .then((result) => {
        if (active) setDepartments(result.data);
      })
      .catch((requestError: unknown) => {
        if (active) setError(getApiErrorMessage(requestError));
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    apiGet<ApiPage<Doctor>>(`/api/doctors?${params}`)
      .then((result) => {
        if (!active) return;
        setDoctors(result.data);
        setPages(result.pagination.pages);
        setTotal(result.pagination.total);
        setError(null);
      })
      .catch((requestError: unknown) => {
        if (active) {
          setError(getApiErrorMessage(requestError));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [params]);

  const applyFilters = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPage(1);
    setLoading(true);
    setError(null);
    setApplied({ query, department, location, minFee, maxFee });
  };

  const clearFilters = () => {
    setQuery("");
    setDepartment("");
    setLocation("");
    setMinFee("");
    setMaxFee("");
    setApplied({ query: "", department: "", location: "", minFee: "", maxFee: "" });
    setPage(1);
    setLoading(true);
    setError(null);
  };

  const changePage = (nextPage: number) => {
    setPage(nextPage);
    setLoading(true);
  };

  const changeSort = (nextSort: string) => {
    setSort(nextSort);
    setPage(1);
    setLoading(true);
  };

  return (
    <main className="mx-3 my-6 flex-1 rounded-[2rem] border border-amber-900/10 bg-white/95 px-4 py-10 shadow-[0_20px_50px_rgba(30,27,75,0.06)] sm:mx-auto sm:my-8 sm:max-w-7xl sm:px-6 lg:px-8 lg:py-14 dark:border-amber-400/15 dark:bg-[#0D1224]/90">
      <MotionSection className="max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-teal-800">CareSync directory</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">Find a specialist</h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">Search verified specialist profiles, compare clinical credentials, and review real appointment availability. Consultation fees are listed in BDT.</p>
      </MotionSection>

      <MotionSection delay={0.08}>
      <form className="mt-8 grid gap-4 rounded-2xl border border-amber-900/10 bg-white p-5 shadow-[0_18px_45px_rgba(30,27,75,0.07)] sm:grid-cols-2 lg:grid-cols-4 dark:border-amber-400/20 dark:bg-[#0D1224]/90 dark:backdrop-blur-xl" onSubmit={applyFilters}>
        <label className="text-sm font-medium text-slate-700">
          Specialist or specialty
          <input className="field-control" onChange={(event) => setQuery(event.target.value)} placeholder="Name, specialty, keywords" value={query} />
        </label>
        <label className="text-sm font-medium text-slate-700">
          Department
          <select className="field-control" onChange={(event) => setDepartment(event.target.value)} value={department}>
            <option value="">All departments</option>
            {departments.map((item) => <option key={recordId(item)} value={item.slug}>{item.name}</option>)}
          </select>
        </label>
        <label className="text-sm font-medium text-slate-700">
          Location
          <input className="field-control" onChange={(event) => setLocation(event.target.value)} placeholder="City or area" value={location} />
        </label>
        <label className="text-sm font-medium text-slate-700">
          Sort by
          <select className="field-control" onChange={(event) => changeSort(event.target.value)} value={sort}>
            <option value="name_asc">Name, A–Z</option>
            <option value="fee_asc">Fee, low to high</option>
            <option value="fee_desc">Fee, high to low</option>
            <option value="experience_desc">Most experienced</option>
            <option value="rating_desc">Highest rated</option>
            <option value="rating_asc">Lowest rated</option>
            <option value="newest">Recently added</option>
          </select>
        </label>
        <div className="grid gap-4 sm:grid-cols-2 lg:col-span-3">
          <label className="text-sm font-medium text-slate-700">
            Minimum fee
            <input className="field-control" inputMode="decimal" min="0" onChange={(event) => setMinFee(event.target.value)} placeholder="Any" type="number" value={minFee} />
          </label>
          <label className="text-sm font-medium text-slate-700">
            Maximum fee
            <input className="field-control" inputMode="decimal" min="0" onChange={(event) => setMaxFee(event.target.value)} placeholder="Any" type="number" value={maxFee} />
          </label>
        </div>
        <div className="flex items-end">
          <button className="h-11 w-full rounded-xl bg-teal-700 px-5 text-sm font-semibold text-white hover:bg-teal-800" type="submit">Apply filters</button>
        </div>
      </form>
      </MotionSection>

      <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-600">{total} verified {total === 1 ? "specialist" : "specialists"}</p>
        {(applied.query || applied.department || applied.location || applied.minFee || applied.maxFee) && <button className="text-sm font-semibold text-teal-800 hover:underline" onClick={clearFilters} type="button">Clear filters</button>}
      </div>

      {loading ? (
        <div className="mt-5"><AsyncStateBoundary state="loading" /></div>
      ) : error ? (
        <div className="mt-5"><AsyncStateBoundary state="error" message={error} /></div>
      ) : visibleDoctors.length ? (
        <>
          <div className="mt-5 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {visibleDoctors.map((doctor) => <DoctorCard doctor={doctor} key={recordId(doctor)} />)}
          </div>
          {pages > 1 && (
            <nav aria-label="Directory pages" className="mt-8 flex items-center justify-center gap-3">
              <button className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 disabled:opacity-40" disabled={page <= 1} onClick={() => changePage(page - 1)} type="button">Previous</button>
              <span className="text-sm text-slate-600">Page {page} of {pages}</span>
              <button className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 disabled:opacity-40" disabled={page >= pages} onClick={() => changePage(page + 1)} type="button">Next</button>
            </nav>
          )}
        </>
      ) : (
        <div className="mt-5"><AsyncStateBoundary state="empty" message="Try a different search or remove a filter to see more specialists." /></div>
      )}

      
    </main>
  );
}
