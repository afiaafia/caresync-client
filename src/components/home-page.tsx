"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";

import { DoctorCard } from "@/components/doctor-card";
import { apiGet, type ApiPage, type Department, type Doctor, type PublicCareSummary, recordId } from "@/lib/api";

const steps = [
  {
    number: "01",
    title: "Find the right specialist",
    description: "Search verified doctors by specialty, department, or location.",
  },
  {
    number: "02",
    title: "Choose an available time",
    description: "Review real availability published by the care team.",
  },
  {
    number: "03",
    title: "Book your visit",
    description: "Request your appointment securely through your patient account.",
  },
  {
    number: "04",
    title: "Stay on top of care",
    description: "Keep upcoming and past appointments together in one place.",
  },
];

export function HomePage() {
  const router = useRouter();
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [demoDoctors, setDemoDoctors] = useState<Doctor[]>([]);
  const [demoLoading, setDemoLoading] = useState(true);
  const [demoError, setDemoError] = useState<string | null>(null);
  const [failedDepartmentImages, setFailedDepartmentImages] = useState<string[]>([]);
  const [publicSummary, setPublicSummary] = useState<PublicCareSummary | null>(null);
  const [summaryError, setSummaryError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [location, setLocation] = useState("");
  const [department, setDepartment] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([
      apiGet<Doctor[]>("/api/doctors/featured", controller.signal),
      apiGet<ApiPage<Department>>("/api/departments?limit=100", controller.signal),
    ])
      .then(([featuredDoctors, departmentPage]) => {
        setDoctors(featuredDoctors);
        setDepartments(departmentPage.data);
      })
      .catch((requestError: unknown) => {
        if (!controller.signal.aborted) {
          setError(requestError instanceof Error ? requestError.message : "The directory could not be loaded.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    apiGet<Doctor[]>("/api/doctors/demo/featured", controller.signal)
      .then(setDemoDoctors)
      .catch((requestError: unknown) => {
        if (!controller.signal.aborted) {
          setDemoError(requestError instanceof Error ? requestError.message : "Demo profiles are unavailable.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setDemoLoading(false);
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    apiGet<PublicCareSummary>("/api/analytics/public", controller.signal)
      .then(setPublicSummary)
      .catch((requestError: unknown) => {
        if (!controller.signal.aborted) {
          setSummaryError(requestError instanceof Error ? requestError.message : "Public care summary is unavailable.");
        }
      });
    return () => controller.abort();
  }, []);

  const search = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (location.trim()) params.set("location", location.trim());
    if (department) params.set("department", department);
    router.push(`/doctors${params.size ? `?${params.toString()}` : ""}`);
  };

  return (
    <main>
      <section className="relative isolate overflow-hidden bg-[#eaf7f4]">
        <div aria-hidden="true" className="pointer-events-none absolute -right-36 -top-32 size-[34rem] rounded-full bg-teal-200/50 blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-48 left-1/4 size-[28rem] rounded-full bg-cyan-100/70 blur-3xl" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:px-8 lg:py-24">
          <div className="animate-[fade-in_500ms_ease-out_both]">
            <p className="inline-flex items-center gap-2 rounded-full border border-teal-200 bg-white/80 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.14em] text-teal-800">
              <span aria-hidden="true" className="size-2 rounded-full bg-teal-500" />
              Care that moves with you
            </p>
            <h1 className="mt-6 max-w-2xl text-4xl font-semibold leading-[1.08] tracking-tight text-slate-950 sm:text-5xl lg:text-6xl">
              Your next step in care starts <span className="text-teal-800">here.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-slate-600 sm:text-lg">
              Find a verified specialist, choose a time that works, and keep your appointments organized in one connected experience.
            </p>
            <form
              aria-label="Search specialists"
              className="mt-8 grid gap-3 rounded-2xl border border-white bg-white p-3 shadow-xl shadow-teal-950/10 sm:grid-cols-2 lg:grid-cols-[1.2fr_1fr_1fr_auto]"
              onSubmit={search}
            >
              <label className="min-w-0">
                <span className="sr-only">Specialist or specialty</span>
                <input
                  className="h-12 w-full rounded-xl border border-transparent bg-slate-50 px-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:bg-white focus:outline-none"
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Specialist or specialty"
                  value={query}
                />
              </label>
              <label className="min-w-0">
                <span className="sr-only">Department</span>
                <select
                  className="h-12 w-full rounded-xl border border-transparent bg-slate-50 px-4 text-sm text-slate-700 focus:border-teal-600 focus:bg-white focus:outline-none"
                  onChange={(event) => setDepartment(event.target.value)}
                  value={department}
                >
                  <option value="">All departments</option>
                  {departments.map((item) => (
                    <option key={recordId(item)} value={item.slug}>{item.name}</option>
                  ))}
                </select>
              </label>
              <label className="min-w-0">
                <span className="sr-only">City or location</span>
                <input
                  className="h-12 w-full rounded-xl border border-transparent bg-slate-50 px-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:bg-white focus:outline-none"
                  onChange={(event) => setLocation(event.target.value)}
                  placeholder="City or location"
                  value={location}
                />
              </label>
              <button className="h-12 rounded-xl bg-teal-700 px-6 text-sm font-semibold text-white transition hover:bg-teal-800" type="submit">
                Find care
              </button>
            </form>
            <p className="mt-4 text-xs text-slate-500">Only specialists verified by CareSync are shown in the public directory.</p>
          </div>

          <div aria-label="CareSync specialist booking preview" className="relative mx-auto w-full max-w-lg">
            <div className="rounded-[2rem] border border-white/80 bg-white p-5 shadow-2xl shadow-teal-950/10 sm:p-7">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-teal-800">Care, connected</p>
                  <h2 className="mt-2 text-xl font-semibold text-slate-950">A clearer way to find care</h2>
                </div>
                <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-teal-50 text-teal-800">
                  <svg aria-hidden="true" className="size-6" fill="none" viewBox="0 0 24 24"><path d="M12 21s-7-4.4-7-10.2A4.2 4.2 0 0 1 12 8.7a4.2 4.2 0 0 1 7 2.1C19 16.6 12 21 12 21Z" stroke="currentColor" strokeLinejoin="round" strokeWidth="1.7" /><path d="M8.5 13h2l1-2.2 1.4 4.1 1-1.9h2" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7" /></svg>
                </span>
              </div>
              <div className="mt-6 space-y-3">
                {[
                  ["Verified specialists", "Profiles reviewed before they appear"],
                  ["Real availability", "Book from published appointment slots"],
                  ["One care dashboard", "Keep your appointments in view"],
                ].map(([title, detail]) => (
                  <div className="flex items-start gap-3 rounded-xl bg-slate-50 p-4" key={title}>
                    <span aria-hidden="true" className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-teal-100 text-xs font-bold text-teal-800">✓</span>
                    <div><p className="text-sm font-semibold text-slate-900">{title}</p><p className="mt-1 text-xs leading-5 text-slate-600">{detail}</p></div>
                  </div>
                ))}
              </div>
              <Link className="mt-5 inline-flex w-full items-center justify-center rounded-xl border border-teal-200 px-4 py-3 text-sm font-semibold text-teal-800 transition hover:bg-teal-50" href="/doctors">
                Browse specialist directory <span aria-hidden="true" className="ml-2">→</span>
              </Link>
            </div>
            <div aria-hidden="true" className="absolute -bottom-5 -left-5 -z-10 size-28 rounded-3xl bg-teal-300/60" />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-teal-800">Meet your care team</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950">Featured specialists</h2>
            <p className="mt-3 max-w-xl text-sm leading-6 text-slate-600">Explore verified specialists currently listed in the CareSync directory.</p>
          </div>
          <Link className="text-sm font-semibold text-teal-800 hover:underline" href="/doctors">View all specialists →</Link>
        </div>
        {loading ? (
          <p className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600" role="status">Loading verified specialists…</p>
        ) : error ? (
          <p className="mt-8 rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-800" role="alert">{error}</p>
        ) : doctors.length === 0 ? (
          <p className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-sm text-slate-600">No verified specialists are listed yet. Please check back soon.</p>
        ) : (
          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {doctors.map((doctor) => <DoctorCard doctor={doctor} key={recordId(doctor)} />)}
          </div>
        )}
      </section>

      <section aria-labelledby="demo-specialists-heading" className="bg-amber-50/70 py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-3xl">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-amber-900">Clearly marked sample data</p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950" id="demo-specialists-heading">Explore demo specialist profiles</h2>
              <p className="mt-3 text-sm leading-6 text-slate-700">These fictional profiles are not real clinicians, have no verified credentials or ratings, and cannot be booked. Real specialists remain separately listed as verified above.</p>
            </div>
            <Link className="text-sm font-semibold text-teal-800 hover:underline" href="/doctors">Browse directory →</Link>
          </div>
          {demoLoading ? (
            <p className="mt-6 text-sm text-slate-600" role="status">Loading clearly labeled demo profiles…</p>
          ) : demoError ? (
            <p className="mt-6 rounded-xl border border-rose-200 bg-white p-4 text-sm text-rose-800" role="alert">{demoError}</p>
          ) : demoDoctors.length ? (
            <div className="mt-7 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {demoDoctors.map((doctor) => <DoctorCard doctor={doctor} key={recordId(doctor)} />)}
            </div>
          ) : (
            <p className="mt-6 rounded-xl border border-dashed border-amber-300 bg-white/70 p-5 text-sm text-slate-700">No demo profiles are currently available.</p>
          )}
        </div>
      </section>

      <section className="bg-white py-14 sm:py-16" aria-labelledby="care-trust-heading">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-teal-800">Care, measured honestly</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950" id="care-trust-heading">Real experiences from CareSync visits</h2>
            <p className="mt-3 text-sm leading-6 text-slate-600">Visit totals and average ratings are aggregated from real completed appointments; individual comments appear only when a patient opts in.</p>
          </div>
          {summaryError ? (
            <p className="mt-6 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800" role="alert">{summaryError}</p>
          ) : !publicSummary ? (
            <p className="mt-6 text-sm text-slate-500" role="status">Loading verified care activity…</p>
          ) : (
            <>
              <dl className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5"><dt className="text-sm font-medium text-slate-600">Completed appointments</dt><dd className="mt-2 text-3xl font-semibold text-slate-950">{publicSummary.completedAppointments.toLocaleString()}</dd></div>
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5"><dt className="text-sm font-medium text-slate-600">Average patient rating</dt><dd className="mt-2 text-3xl font-semibold text-slate-950">{publicSummary.averagePatientRating === null ? "Not rated yet" : `${publicSummary.averagePatientRating.toFixed(1)} / 5`}</dd><p className="mt-1 text-xs text-slate-500">{publicSummary.ratedAppointments.toLocaleString()} completed visits rated</p></div>
              </dl>
              <div aria-label="Patient testimonials" className="mt-6 flex snap-x gap-4 overflow-x-auto pb-3">
                {publicSummary.testimonials.length ? publicSummary.testimonials.map((item, index) => (
                  <figure className="w-[min(85vw,24rem)] shrink-0 snap-start rounded-2xl border border-slate-200 bg-white p-5" key={`${item.specialist}-${index}`}>
                    <blockquote className="text-sm leading-6 text-slate-700">“{item.review}”</blockquote>
                    <figcaption className="mt-4 flex items-center justify-between gap-3 text-xs"><span className="font-semibold text-slate-900">Patient review of {item.specialist}</span><span className="text-amber-700">★ {item.rating} / 5</span></figcaption>
                  </figure>
                )) : <p className="rounded-xl border border-dashed border-slate-300 p-5 text-sm text-slate-600">No public patient testimonials have been shared yet.</p>}
              </div>
            </>
          )}
        </div>
      </section>

      <section className="bg-white py-16 sm:py-20" id="departments">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-teal-800">Care by specialty</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950">Explore departments</h2>
            <p className="mt-3 text-sm leading-6 text-slate-600">Departments listed here are managed by the CareSync care team.</p>
          </div>
          {loading ? (
            <p className="mt-8 text-sm text-slate-500" role="status">Loading departments…</p>
          ) : departments.length ? (
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {departments.slice(0, 6).map((item, index) => (
                <Link className="group rounded-2xl border border-slate-200 bg-slate-50 p-5 transition hover:border-teal-300 hover:bg-teal-50" href={`/doctors?department=${encodeURIComponent(item.slug)}`} key={recordId(item)}>
                  {item.imageUrl && !failedDepartmentImages.includes(recordId(item)) ? (
                    <span className="relative block h-36 overflow-hidden rounded-xl bg-teal-50 shadow-sm">
                      <Image
                        alt={`${item.name} healthcare service`}
                        className="object-cover"
                        fill
                        onError={() => setFailedDepartmentImages((failed) => [...failed, recordId(item)])}
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        src={item.imageUrl}
                        unoptimized
                      />
                    </span>
                  ) : (
                    <span aria-hidden="true" className="flex size-11 items-center justify-center rounded-xl bg-white text-lg font-semibold text-teal-800 shadow-sm">{["♡", "⌁", "✚", "◉", "◇", "＋"][index % 6]}</span>
                  )}
                  <h3 className="mt-4 font-semibold text-slate-950 group-hover:text-teal-900">{item.name}</h3>
                  {item.isDemo && <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-amber-900">Demo department</p>}
                  <p className="mt-1 line-clamp-2 text-sm leading-5 text-slate-600">{item.description || `Browse verified ${item.name.toLowerCase()} specialists.`}</p>
                </Link>
              ))}
            </div>
          ) : (
            <p className="mt-8 rounded-2xl border border-dashed border-slate-300 p-7 text-sm text-slate-600">Departments will appear here when the care team adds them.</p>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20" id="how-it-works">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-teal-800">Simple by design</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950">How CareSync works</h2>
          <p className="mt-3 text-sm leading-6 text-slate-600">From finding a specialist to keeping your visit organized, each step is clear.</p>
        </div>
        <ol className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step) => (
            <li className="rounded-2xl border border-slate-200 bg-white p-6" key={step.number}>
              <span className="text-sm font-bold tracking-widest text-teal-700">{step.number}</span>
              <h3 className="mt-4 text-base font-semibold text-slate-950">{step.title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">{step.description}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="bg-teal-950 py-16 text-white sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div id="about">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-teal-200">About CareSync</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight">A more connected experience for specialist care.</h2>
            <p className="mt-5 max-w-xl text-sm leading-7 text-teal-50/80">
              CareSync brings verified specialist profiles, published appointment availability, and appointment management into a single patient experience.
            </p>
          </div>
          <div className="rounded-2xl border border-white/15 bg-white/5 p-6" id="contact">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-teal-200">Contact</p>
            <h2 className="mt-3 text-xl font-semibold">Need help with your care?</h2>
            <p className="mt-3 text-sm leading-6 text-teal-50/80">
              Send the CareSync team a support request, or find contact and location details provided by a specialist.
            </p>
            <Link className="mt-5 inline-flex rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-teal-950 hover:bg-teal-50" href="/contact">Contact CareSync</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
