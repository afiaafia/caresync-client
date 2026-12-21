"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";

import { AsyncStateBoundary } from "@/components/async-state-boundary";
import { DoctorCard } from "@/components/doctor-card";
import { apiGet, type ApiPage, type Department, type Doctor, recordId } from "@/lib/api";
import { getApiErrorMessage } from "@/lib/auth-api";

export interface DoctorFilters {
  q?: string;
  department?: string;
  location?: string;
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
  const [demoDoctors, setDemoDoctors] = useState<Doctor[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [pages, setPages] = useState(0);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [demoLoading, setDemoLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [demoError, setDemoError] = useState<string | null>(null);

  const params = useMemo(() => {
    const search = new URLSearchParams({ page: String(page), limit: "12", sort });
    if (applied.query.trim()) search.set("q", applied.query.trim());
    if (applied.department) search.set("department", applied.department);
    if (applied.location.trim()) search.set("location", applied.location.trim());
    if (applied.minFee !== "") search.set("minFee", applied.minFee);
    if (applied.maxFee !== "") search.set("maxFee", applied.maxFee);
    return search.toString();
  }, [applied, page, sort]);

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

  useEffect(() => {
    let active = true;
    apiGet<ApiPage<Doctor>>(`/api/doctors/demo?${params}`)
      .then((result) => {
        if (!active) return;
        setDemoDoctors(result.data);
        setDemoError(null);
      })
      .catch((requestError: unknown) => {
        if (active) setDemoError(getApiErrorMessage(requestError));
      })
      .finally(() => {
        if (active) setDemoLoading(false);
      });
    return () => {
      active = false;
    };
  }, [params]);

  const applyFilters = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPage(1);
    setLoading(true);
    setDemoLoading(true);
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
    setDemoLoading(true);
    setError(null);
  };

  const changePage = (nextPage: number) => {
    setPage(nextPage);
    setLoading(true);
    setDemoLoading(true);
  };

  const changeSort = (nextSort: string) => {
    setSort(nextSort);
    setPage(1);
    setLoading(true);
    setDemoLoading(true);
  };

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <div className="max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-teal-800">CareSync directory</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">Find a specialist</h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">Search verified specialist profiles and review real appointment availability. Clearly separated demo profiles are fictional, unverified, and cannot be booked. Consultation fees are listed in BDT.</p>
      </div>

      <form className="mt-8 grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:grid-cols-2 lg:grid-cols-4" onSubmit={applyFilters}>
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

      <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-600">{total} verified {total === 1 ? "specialist" : "specialists"}</p>
        {(applied.query || applied.department || applied.location || applied.minFee || applied.maxFee) && <button className="text-sm font-semibold text-teal-800 hover:underline" onClick={clearFilters} type="button">Clear filters</button>}
      </div>

      {loading ? (
        <div className="mt-5"><AsyncStateBoundary state="loading" /></div>
      ) : error ? (
        <div className="mt-5"><AsyncStateBoundary state="error" message={error} /></div>
      ) : doctors.length ? (
        <>
          <div className="mt-5 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {doctors.map((doctor) => <DoctorCard doctor={doctor} key={recordId(doctor)} />)}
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

      <section aria-labelledby="demo-directory-heading" className="mt-14 rounded-3xl border border-amber-200 bg-amber-50/70 p-5 sm:p-8">
        <div className="max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-amber-900">Fictional sample data</p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950" id="demo-directory-heading">Demo profiles · not real clinicians</h2>
          <p className="mt-2 text-sm leading-6 text-slate-700">These sample profiles have no verified medical credentials or ratings. They are not active providers and appointment booking is disabled.</p>
        </div>
        {demoLoading ? (
          <div className="mt-5"><AsyncStateBoundary state="loading" /></div>
        ) : demoError ? (
          <div className="mt-5"><AsyncStateBoundary state="error" message={demoError} /></div>
        ) : demoDoctors.length ? (
          <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {demoDoctors.map((doctor) => <DoctorCard doctor={doctor} key={recordId(doctor)} />)}
          </div>
        ) : (
          <div className="mt-5"><AsyncStateBoundary state="empty" message="No demo profiles match these filters." /></div>
        )}
      </section>
    </main>
  );
}
