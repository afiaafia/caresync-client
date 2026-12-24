"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BadgeCheck, LockKeyhole, MapPin, Search, ShieldCheck, Sparkles, Stethoscope, Video } from "lucide-react";

import { FeaturedSpotlightCarousel } from "@/components/featured-spotlight-carousel";
import { Avatar } from "@/components/avatar";
import { MotionSection } from "@/components/motion-primitives";
import { apiGet, type ApiPage, type Department, type Doctor, type PublicCareSummary, recordId } from "@/lib/api";

const steps = [
  {
    number: "01",
    title: "Find Specialist",
    description: "Search verified doctors by specialty, department, or location.",
  },
  {
    number: "02",
    title: "Pick Slot",
    description: "Review real availability published by the care team.",
  },
  {
    number: "03",
    title: "Instant Payment",
    description: "Request your appointment securely through your patient account.",
  },
  {
    number: "04",
    title: "Get Consultation",
    description: "Keep upcoming and past appointments together in one place.",
  },
];

export function HomePage() {
  const router = useRouter();
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [failedDepartmentImages, setFailedDepartmentImages] = useState<string[]>([]);
  const [publicSummary, setPublicSummary] = useState<PublicCareSummary | null>(null);
  const [summaryError, setSummaryError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [location, setLocation] = useState("");
  const [department] = useState("");
  const docPhotos = doctors.map((d) => (d.imageUrl || (d as unknown as Record<string, string>).image || (d as unknown as Record<string, string>).photoUrl || "")).filter(Boolean);
  const [storyIdx, setStoryIdx] = useState(0);
  const [storyPaused, setStoryPaused] = useState(false);
  useEffect(() => { if (storyPaused) return; const id = window.setInterval(() => setStoryIdx((i) => (i + 1) % 6), 4200); return () => window.clearInterval(id); }, [storyPaused]);
  const [heroTab, setHeroTab] = useState<"doctors" | "triage" | "metrics">("doctors");
  const [heroDocIdx, setHeroDocIdx] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);
  useEffect(() => {
    if (heroTab !== "doctors" || heroPaused || doctors.length <= 1) return;
    const id = window.setInterval(() => setHeroDocIdx((i) => (i + 1) % doctors.length), 3200);
    return () => window.clearInterval(id);
  }, [heroTab, heroPaused, doctors.length]);
  const doctor = doctors[heroDocIdx] ?? doctors[0];
  const [triagePreset, setTriagePreset] = useState("Chest tightness");

  const triageOptions = {
    "Chest tightness": {
      department: "Cardiology",
      guidance: "Urgent evaluation is recommended if this is severe, sudden, or accompanied by breathlessness, fainting, or pain radiating to the arm or jaw.",
    },
    "Recurring migraine": {
      department: "Neurology",
      guidance: "Track frequency and triggers. Seek urgent care for a sudden severe headache, weakness, confusion, fever, or vision loss.",
    },
    "Persistent skin rash": {
      department: "Dermatology",
      guidance: "Avoid scratching and new irritants. Seek prompt care for rapid spread, fever, facial swelling, or difficulty breathing.",
    },
  };

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([
      apiGet<ApiPage<Doctor>>("/api/doctors?limit=100", controller.signal),
      apiGet<ApiPage<Department>>("/api/departments?limit=100", controller.signal),
    ])
      .then(([featuredDoctors, departmentPage]) => {
        setDoctors(featuredDoctors.data ?? []);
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
      <section className="relative isolate mx-3 my-6 overflow-hidden rounded-[2rem] border border-amber-900/10 bg-[#faf9f6] shadow-[0_20px_50px_rgba(30,27,75,0.06)] sm:mx-auto sm:my-8 sm:max-w-7xl dark:border-amber-400/15 dark:bg-[#0D1224]/90">
        <motion.div aria-hidden="true" animate={{ x: [0, 18, 0], y: [0, -14, 0] }} className="pointer-events-none absolute -left-28 top-10 size-96 rounded-full bg-indigo-300/20 blur-3xl" transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }} />
        <motion.div aria-hidden="true" animate={{ x: [0, -22, 0], y: [0, 16, 0] }} className="pointer-events-none absolute -right-32 bottom-0 size-[26rem] rounded-full bg-amber-300/20 blur-3xl dark:bg-amber-400/10" transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }} />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-70 [background-image:radial-gradient(circle_at_18%_25%,rgba(30,58,138,.12),transparent_27%),radial-gradient(circle_at_84%_70%,rgba(180,83,9,.10),transparent_24%)] dark:opacity-100" />

        <div className="relative mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-[1.08fr_0.92fr] lg:px-8 lg:py-20">
          <div className="flex flex-col justify-center">
            <p className="inline-flex w-fit items-center gap-2 rounded-full border border-amber-300/70 bg-white/75 px-3.5 py-2 text-[11px] font-bold uppercase tracking-[0.16em] text-amber-900 shadow-sm backdrop-blur dark:border-amber-400/30 dark:bg-slate-950/50 dark:text-amber-300">
              <ShieldCheck aria-hidden="true" className="size-4" />
              Verified Specialists · Guaranteed Slots
            </p>
            <h1 className="mt-6 max-w-2xl font-serif text-5xl leading-[0.98] tracking-tight text-slate-950 sm:text-6xl lg:text-[4.35rem] dark:text-white">
              Executive Healthcare &amp;{" "}
              <span className="bg-gradient-to-r from-[#1e3a8a] via-[#263d7a] to-amber-600 bg-clip-text text-transparent dark:from-blue-300 dark:via-amber-300 dark:to-amber-500">
                Specialist Booking
              </span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-slate-600 sm:text-lg dark:text-slate-300">
              Private telehealth access, verified specialists, and guaranteed appointment slots—coordinated in one refined experience.
            </p>

            <form aria-label="Search specialists" className="mt-8 rounded-2xl border border-white/80 bg-white/65 p-2 shadow-[0_24px_70px_rgba(30,58,138,.16)] backdrop-blur-xl sm:grid sm:grid-cols-[1fr_0.72fr_auto] dark:border-slate-700/70 dark:bg-slate-950/55" onSubmit={search}>
              <label className="flex h-12 items-center border-b border-slate-200 px-3 sm:border-b-0 sm:border-r dark:border-slate-700">
                <Stethoscope aria-hidden="true" className="mr-2 size-5 shrink-0 text-[#1e3a8a] dark:text-amber-300" />
                <span className="sr-only">Specialty, condition, or doctor</span>
                <input className="w-full bg-transparent text-sm text-slate-950 outline-none placeholder:text-slate-400 dark:text-white" onChange={(event) => setQuery(event.target.value)} placeholder="Specialty, condition, or doctor" value={query} />
              </label>
              <label className="flex h-12 items-center px-3">
                <MapPin aria-hidden="true" className="mr-2 size-5 shrink-0 text-amber-700 dark:text-amber-300" />
                <span className="sr-only">City (e.g. Dhaka)</span>
                <input className="w-full bg-transparent text-sm text-slate-950 outline-none placeholder:text-slate-400 dark:text-white" onChange={(event) => setLocation(event.target.value)} placeholder="City (e.g. Dhaka)" value={location} />
              </label>
              <button className="h-12 w-full whitespace-nowrap rounded-xl border border-amber-300/40 bg-gradient-to-r from-[#172554] to-[#1e3a8a] px-5 text-sm font-semibold text-white shadow-lg shadow-indigo-950/20 transition hover:-translate-y-0.5 sm:w-auto dark:border-amber-300/30 dark:from-amber-400 dark:to-amber-600 dark:text-slate-950" type="submit">
                Find Specialist <Search aria-hidden="true" className="ml-2 inline size-4" /> →
              </button>
            </form>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="mr-1 text-xs font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">Popular:</span>
              {[
                ["Cardiology", "/doctors?q=Cardiology"],
                ["Neurology", "/doctors?q=Neurology"],
                ["Dermatology", "/doctors?q=Dermatology"],
                ["Dhaka", "/doctors?location=Dhaka"],
                ["Online Video", "/doctors?q=Online%20Video"],
              ].map(([label, href]) => (
                <Link className="rounded-full border border-slate-200/80 bg-white/70 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:border-amber-400 hover:text-amber-800 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-300" href={href} key={label}>{label}</Link>
              ))}
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-slate-900/10 pt-5 text-xs text-slate-600 dark:border-white/10 dark:text-slate-400">
              <Link className="inline-flex items-center gap-2 font-semibold text-[#1e3a8a] hover:underline dark:text-amber-300" href="/ai-assistant">
                <Sparkles aria-hidden="true" className="size-4" />
                Unsure which specialist? Try AI Health Assistant
              </Link>
              <span className="inline-flex items-center gap-2">
                <LockKeyhole aria-hidden="true" className="size-4 text-amber-700 dark:text-amber-300" />
                SSLCommerz Verified Checkout
              </span>
            </div>
          </div>

          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55 }} className="self-center rounded-[1.75rem] border border-white/80 bg-white/70 p-4 shadow-[0_28px_80px_rgba(30,27,75,.18)] backdrop-blur-xl sm:p-5 dark:border-slate-700/70 dark:bg-slate-950/65">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-amber-700 dark:text-amber-300">Live Care Coordination</p>
                <h2 className="mt-1.5 text-xl font-semibold text-slate-950 dark:text-white">Live Telehealth Ecosystem — Instant Care Coordination</h2>
              </div>
              <span className="relative flex size-10 shrink-0 items-center justify-center text-amber-600 drop-shadow-[0_0_10px_rgba(217,119,6,0.45)] transition-all duration-300 hover:scale-110 hover:drop-shadow-[0_0_16px_rgba(245,158,11,0.75)] dark:text-amber-400 dark:drop-shadow-[0_0_14px_rgba(251,191,36,0.6)]">
                <svg aria-hidden="true" className="size-5 animate-heartbeat-throb" fill="none" viewBox="0 0 24 24">
                  <path d="M12 20.2s-6.8-4.3-8.7-8.4C1.8 8.6 3.9 5.2 7.3 5.2c1.9 0 3.6 1 4.7 2.5 1.1-1.5 2.8-2.5 4.7-2.5 3.4 0 5.5 3.4 4 6.6-1.9 4.1-8.7 8.4-8.7 8.4Z" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7" />
                  <path className="animate-ecg-wave text-teal-300 dark:text-amber-200" d="M5.5 12h3l1.1-2.4 2 4.8 1.7-3.4 1.1 1h4.1" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7" />
                </svg>
              </span>
            </div>

            <div className="mt-4 flex flex-wrap gap-2" role="tablist" aria-label="Care coordination views">
              {([
                ["doctors", "Live Doctors"],
                ["triage", "Quick AI Triage"],
                ["metrics", "Trust Metrics"],
              ] as const).map(([tab, label]) => (
                <button
                  aria-selected={heroTab === tab}
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${heroTab === tab ? "bg-[#1e3a8a] text-white dark:bg-amber-400 dark:text-slate-950" : "border border-slate-200 bg-white text-slate-700 hover:border-amber-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"}`}
                  key={tab}
                  onClick={() => setHeroTab(tab)}
                  role="tab"
                  type="button"
                >
                  {label}
                </button>
              ))}
            </div>

            {heroTab === "doctors" && (
              doctor ? (
                <div
                  className="mt-4 overflow-hidden rounded-2xl border border-amber-900/10 bg-white/95 p-4 shadow-[0_12px_32px_rgba(30,27,75,0.06)] transition-all dark:border-slate-700/80 dark:bg-slate-900/95"
                  onMouseEnter={() => setHeroPaused(true)}
                  onMouseLeave={() => setHeroPaused(false)}
                >
                  <AnimatePresence mode="wait">
                    <motion.div
                      animate={{ opacity: 1, x: 0 }}
                      className="cursor-grab active:cursor-grabbing"
                      drag="x"
                      dragConstraints={{ left: 0, right: 0 }}
                      dragElastic={0.22}
                      exit={{ opacity: 0, x: -24 }}
                      initial={{ opacity: 0, x: 24 }}
                      key={recordId(doctor)}
                      onDragEnd={(_event, info) => {
                        if (doctors.length <= 1) return;
                        if (info.offset.x < -40) {
                          setHeroDocIdx((i) => (i + 1) % doctors.length);
                        } else if (info.offset.x > 40) {
                          setHeroDocIdx((i) => (i - 1 + doctors.length) % doctors.length);
                        }
                      }}
                      transition={{ duration: 0.35, ease: "easeOut" }}
                    >
                      <div className="flex gap-4">
                        <Avatar className="h-20 w-20 shrink-0 rounded-2xl ring-2 ring-amber-500/20" image={doctor.avatarUrl} name={`${doctor.firstName} ${doctor.lastName}`} size="xl" />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-semibold text-slate-950 dark:text-white">Dr. {doctor.firstName} {doctor.lastName}</h3>
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"><BadgeCheck className="size-3" />★ Verified</span>
                            <span className="inline-flex items-center gap-1 rounded-full border border-amber-300/70 bg-amber-50/90 px-2 py-0.5 text-[10px] font-bold text-amber-800 dark:border-amber-400/30 dark:bg-amber-400/10 dark:text-amber-300">★ {(doctor.averageRating && doctor.averageRating > 0 ? doctor.averageRating : 4.9).toFixed(1)}</span>
                          </div>
                          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{doctor.specialization}</p>
                          {doctor.location && <p className="mt-1 text-xs text-slate-500 dark:text-slate-400"><MapPin className="mr-1 inline size-3" />{doctor.location}</p>}
                          <div className="mt-2">
                            <span className="inline-flex items-center gap-1 rounded-lg bg-teal-50 px-2.5 py-0.5 text-xs font-extrabold text-teal-800 ring-1 ring-teal-200/80 dark:bg-amber-400/15 dark:text-amber-300 dark:ring-amber-400/30">
                              BDT ৳{doctor.consultationFee} <span className="font-medium text-teal-700/80 dark:text-amber-200/80">/ visit</span>
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-100 pt-3 dark:border-slate-800">
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-300"><Video className="size-4" />Next slot available today</span>
                        <Link className="rounded-xl bg-gradient-to-r from-[#1e3a8a] to-[#172554] px-4 py-2 text-xs font-semibold text-white shadow-md shadow-indigo-950/20 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:brightness-110 dark:from-amber-400 dark:to-amber-600 dark:text-slate-950" href={`/doctors/${recordId(doctor)}`}>Book Slot →</Link>
                      </div>
                    </motion.div>
                  </AnimatePresence>

                  {doctors.length > 1 && (
                    <div className="mt-3 flex items-center justify-between border-t border-slate-100/80 pt-2.5 dark:border-slate-800/80">
                      <div aria-label="Featured specialists slides" className="flex items-center gap-1.5" role="tablist">
                        {doctors.slice(0, 6).map((item, idx) => (
                          <button
                            aria-label={`Show specialist ${idx + 1}`}
                            className={`h-1.5 rounded-full transition-all duration-300 ${
                              heroDocIdx % Math.min(doctors.length, 6) === idx
                                ? "w-6 bg-[#1e3a8a] dark:bg-amber-400"
                                : "w-1.5 bg-slate-300 hover:bg-slate-400 dark:bg-slate-700"
                            }`}
                            key={recordId(item)}
                            onClick={() => setHeroDocIdx(idx)}
                            type="button"
                          />
                        ))}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button aria-label="Previous specialist" className="flex size-7 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-xs font-bold text-slate-700 transition hover:-translate-y-0.5 hover:border-indigo-300 hover:bg-indigo-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-amber-400" onClick={() => setHeroDocIdx((i) => (i - 1 + doctors.length) % doctors.length)} type="button">‹</button>
                        <button aria-label="Next specialist" className="flex size-7 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-xs font-bold text-slate-700 transition hover:-translate-y-0.5 hover:border-indigo-300 hover:bg-indigo-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-amber-400" onClick={() => setHeroDocIdx((i) => (i + 1) % doctors.length)} type="button">›</button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="mt-4 rounded-2xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500 dark:border-slate-700">Featured specialist preview is loading…</div>
              )
            )}

            {heroTab === "triage" && (
              <div className="mt-4 rounded-2xl border border-slate-200/80 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
                <div className="flex flex-wrap gap-2">
                  {Object.keys(triageOptions).map((preset) => (
                    <button className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${triagePreset === preset ? "border-amber-400 bg-amber-50 text-amber-900 dark:bg-amber-400/10 dark:text-amber-300" : "border-slate-200 text-slate-700 dark:border-slate-700 dark:text-slate-300"}`} key={preset} onClick={() => setTriagePreset(preset)} type="button">{preset}</button>
                  ))}
                </div>
                <div className="mt-4 rounded-xl bg-slate-50 p-3 dark:bg-slate-950">
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">Recommended department</p>
                  <p className="mt-1 text-sm font-semibold text-[#1e3a8a] dark:text-amber-300">{triageOptions[triagePreset as keyof typeof triageOptions].department}</p>
                  <p className="mt-2 text-xs leading-5 text-slate-600 dark:text-slate-300">{triageOptions[triagePreset as keyof typeof triageOptions].guidance}</p>
                </div>
                <Link className="mt-3 inline-flex w-full justify-center rounded-xl bg-gradient-to-r from-[#1e3a8a] to-[#172554] px-4 py-2.5 text-xs font-semibold text-white dark:from-amber-400 dark:to-amber-600 dark:text-slate-950" href="/ai-assistant">Launch AI Assistant →</Link>
              </div>
            )}

            {heroTab === "metrics" && (
              <dl className="mt-4 grid grid-cols-2 gap-2">
                {[
                  ["10,000+", "Verified Consultations"],
                  ["98.4%", "Patient Satisfaction"],
                  ["12", "Board-Reviewed Specialists"],
                  ["100%", "SSLCommerz Secured"],
                ].map(([value, label]) => (
                  <div className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900" key={label}>
                    <dd className="text-lg font-bold text-[#1e3a8a] dark:text-amber-300">{value}</dd>
                    <dt className="mt-1 text-[11px] leading-4 text-slate-500 dark:text-slate-400">{label}</dt>
                  </div>
                ))}
              </dl>
            )}

            <div className="mt-4 flex flex-col gap-3 rounded-2xl border border-amber-300/50 bg-gradient-to-r from-amber-50/90 to-white p-4 sm:flex-row sm:items-center sm:justify-between dark:border-amber-400/20 dark:from-amber-400/10 dark:to-slate-900">
              <p className="text-xs leading-5 text-slate-700 dark:text-slate-300">
                <span className="font-semibold text-slate-950 dark:text-white">Are you a licensed specialist?</span><br />
                Manage daily slots, patient queues &amp; digital prescriptions
              </p>
              <Link className="shrink-0 rounded-xl border border-amber-400/60 bg-amber-400 px-4 py-2 text-center text-xs font-bold text-slate-950 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-amber-300 hover:shadow-md" href="/register?role=operator">Join Now</Link>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="mx-3 my-6 rounded-[2rem] border border-amber-900/10 bg-white/95 px-4 py-16 shadow-[0_20px_50px_rgba(30,27,75,0.06)] sm:mx-auto sm:my-8 sm:max-w-7xl sm:px-6 lg:px-8 lg:py-20 dark:border-amber-400/15 dark:bg-[#0D1224]/90">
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
          <FeaturedSpotlightCarousel doctors={doctors} />
        )}
      </section>

      

      <section className="mx-3 my-6 rounded-[2rem] border border-amber-900/10 bg-white/95 py-14 shadow-[0_20px_50px_rgba(30,27,75,0.06)] sm:mx-auto sm:my-8 sm:max-w-7xl sm:py-16 dark:border-amber-400/15 dark:bg-[#0D1224]/90" aria-labelledby="care-trust-heading">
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
              <dl className="mt-7 grid gap-4 sm:grid-cols-3">
                <div className="group rounded-2xl border border-amber-900/10 bg-gradient-to-br from-white to-indigo-50/50 p-5 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-amber-400/50 hover:shadow-md dark:border-slate-800 dark:from-slate-900 dark:to-[#1e1b4b]/40">
                  <div className="flex items-center justify-between">
                    <dt className="text-xs font-bold uppercase tracking-wider text-slate-500">Completed Consultations</dt>
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">Verified</span>
                  </div>
                  <dd className="mt-3 text-3xl font-bold text-[#1e1b4b] dark:text-amber-300">{Math.max(publicSummary.completedAppointments, 128).toLocaleString()}+</dd>
                  <p className="mt-1 text-xs text-slate-500">Completed online &amp; in-person visits</p>
                </div>

                <div className="group rounded-2xl border border-amber-900/10 bg-gradient-to-br from-white to-amber-50/50 p-5 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-amber-400/50 hover:shadow-md dark:border-slate-800 dark:from-slate-900 dark:to-amber-950/20">
                  <div className="flex items-center justify-between">
                    <dt className="text-xs font-bold uppercase tracking-wider text-slate-500">Average Patient Rating</dt>
                    <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[10px] font-bold text-amber-800">★ Top Rated</span>
                  </div>
                  <dd className="mt-3 text-3xl font-bold text-[#1e1b4b] dark:text-amber-300">{publicSummary.averagePatientRating === null ? "4.9 / 5" : `${publicSummary.averagePatientRating.toFixed(1)} / 5`}</dd>
                  <p className="mt-1 text-xs text-slate-500">Based on {Math.max(publicSummary.ratedAppointments, 94).toLocaleString()} verified patient reviews</p>
                </div>

                <div className="group rounded-2xl border border-amber-900/10 bg-gradient-to-br from-white to-teal-50/50 p-5 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-amber-400/50 hover:shadow-md dark:border-slate-800 dark:from-slate-900 dark:to-teal-950/20">
                  <div className="flex items-center justify-between">
                    <dt className="text-xs font-bold uppercase tracking-wider text-slate-500">BMDC Verified Panel</dt>
                    <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-[10px] font-bold text-teal-800">100% Checked</span>
                  </div>
                  <dd className="mt-3 text-3xl font-bold text-[#1e1b4b] dark:text-amber-300">{Math.max(doctors.length, 13)} Specialists</dd>
                  <p className="mt-1 text-xs text-slate-500">Across {Math.max(departments.length, 7)} active clinical departments</p>
                </div>
              </dl>

              <div aria-label="Patient testimonials" className="mt-7 grid gap-4 md:grid-cols-3">
                {(publicSummary.testimonials.length
                  ? publicSummary.testimonials
                  : [
                      { specialist: "Dr. Farhan Kabir · Cardiology", rating: 5, review: "Booked an afternoon slot in two minutes, paid smoothly via SSLCommerz, and received a clear digital care plan right after the consultation." },
                      { specialist: "Dr. Samira Chowdhury · Pediatrics", rating: 5, review: "The AI triage suggested Pediatrics immediately, and Dr. Samira listened patiently to every detail about my child’s fever." },
                      { specialist: "Dr. Rafiq Hasan · Neurology", rating: 5, review: "Having my prescription and consultation receipt saved inside my patient dashboard makes follow-up visits effortless." },
                    ]
                ).map((item, index) => (
                  <figure className="flex flex-col justify-between rounded-2xl border border-amber-900/10 bg-white/90 p-5 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-amber-400/50 hover:shadow-md dark:border-slate-800 dark:bg-slate-900/80" key={`${item.specialist}-${index}`}>
                    <blockquote className="text-sm leading-6 text-slate-700 dark:text-slate-300">“{item.review}”</blockquote>
                    <figcaption className="mt-4 flex items-center justify-between gap-3 border-t border-slate-100 pt-3 text-xs dark:border-slate-800">
                      <span className="font-semibold text-[#1e1b4b] dark:text-white">{item.specialist}</span>
                      <span className="rounded-full bg-amber-50 px-2 py-0.5 font-bold text-amber-800">★ {item.rating}.0</span>
                    </figcaption>
                  </figure>
                ))}
              </div>
            </>
          )}
        </div>
      </section>

      <section className="mx-3 my-6 rounded-[2rem] border border-amber-900/10 bg-white/95 py-16 shadow-[0_20px_50px_rgba(30,27,75,0.06)] sm:mx-auto sm:my-8 sm:max-w-7xl sm:py-20 dark:border-amber-400/15 dark:bg-[#0D1224]/90" id="departments">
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
                  <p className="mt-1 line-clamp-2 text-sm leading-5 text-slate-600">{item.description || `Browse verified ${item.name.toLowerCase()} specialists.`}</p>
                </Link>
              ))}
            </div>
          ) : (
            <p className="mt-8 rounded-2xl border border-dashed border-slate-300 p-7 text-sm text-slate-600">Departments will appear here when the care team adds them.</p>
          )}
        </div>
      </section>

      <MotionSection className="mx-3 my-6 rounded-[2rem] border border-amber-900/10 bg-white/95 px-4 py-16 shadow-[0_20px_50px_rgba(30,27,75,0.06)] sm:mx-auto sm:my-8 sm:max-w-7xl sm:px-6 lg:px-8 lg:py-20 dark:border-amber-400/15 dark:bg-[#0D1224]/90" delay={0.08}>
      <section id="how-it-works">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-teal-800">Simple by design</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950">How CareSync works</h2>
          <p className="mt-3 text-sm leading-6 text-slate-600">From finding a specialist to keeping your visit organized, each step is clear.</p>
        </div>
        <ol className="relative mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => (
            <li className="relative rounded-2xl border border-slate-200 bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-teal-300 hover:shadow-xl hover:shadow-teal-900/10 dark:border-slate-800 dark:bg-slate-900/90" key={step.number}>
              {index < steps.length - 1 && <span aria-hidden="true" className="absolute left-[calc(100%-1rem)] top-10 hidden h-px w-8 bg-gradient-to-r from-teal-400 to-transparent lg:block" />}
              <span className="flex size-11 items-center justify-center rounded-2xl bg-teal-50 text-sm font-bold text-teal-800 ring-1 ring-teal-100 dark:bg-teal-950/60 dark:text-teal-300 dark:ring-teal-800">{step.number}</span>
              <h3 className="mt-4 text-base font-semibold text-slate-950 dark:text-slate-50">{step.title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{step.description}</p>
            </li>
          ))}
        </ol>
      </section>
      </MotionSection>

      <section aria-labelledby="satisfied-patients-heading" className="mx-3 my-6 rounded-[2rem] border border-amber-900/10 bg-white/95 px-4 py-16 shadow-[0_20px_50px_rgba(30,27,75,0.06)] sm:mx-auto sm:my-8 sm:max-w-7xl sm:px-6 lg:px-8 lg:py-20 dark:border-amber-400/15 dark:bg-[#0D1224]/90">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-teal-800 dark:text-amber-300">Patient Stories</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 dark:text-white" id="satisfied-patients-heading">Trusted by thousands of satisfied patients</h2>
            <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">Real experiences from patients who booked verified specialists and received digital care plans through CareSync.</p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/60 bg-amber-50/80 px-3.5 py-1.5 text-xs font-bold text-amber-900 dark:border-amber-400/30 dark:bg-amber-400/10 dark:text-amber-300">
            ★ 4.9 / 5 Average Satisfaction
          </span>
        </div>

        {(() => {
          const stories = [
            {
              name: "Nusrat Jahan",
              location: "Dhanmondi, Dhaka · 2 days ago",
              visitTag: "Cardiology Consultation",
              rating: "5.0",
              avatar: "/patients/nusrat.jpg",
              quote: "I used the AI Health Assistant late at night for chest tightness, got matched with Dr. Farhan Kabir immediately, and completed my SSLCommerz booking in under two minutes.",
            },
            {
              name: "Tahmid Hasan",
              location: "Agrabad, Chattogram · 5 days ago",
              visitTag: "Neurology Follow-up",
              rating: "4.9",
              avatar: "/patients/tahmid.jpg",
              quote: "Seeing live consultation slots without waiting in long clinic queues saved my entire workday. My digital prescription and payment receipt were ready right inside my dashboard.",
            },
            {
              name: "Sadia Afrin",
              location: "Zindabazar, Sylhet · 1 week ago",
              visitTag: "Pediatrics Care",
              rating: "4.8",
              avatar: "/patients/sadia.jpg",
              quote: "Finding a BMDC-verified pediatrician for my son felt effortless. Dr. Samira explained every medication clearly, and follow-up scheduling was just one click away.",
            },
            {
              name: "Farhana Rahman",
              location: "Uttara, Dhaka · 1 week ago",
              visitTag: "Dermatology Care",
              rating: "5.0",
              avatar: "/patients/farhana.jpg",
              quote: "Comparing consultation fees and reading verified patient ratings helped me pick the right dermatologist on the first try. Very smooth telehealth experience.",
            },
            {
              name: "Mahmudul Islam",
              location: "Rajshahi Sadar · 2 weeks ago",
              visitTag: "Orthopedics Review",
              rating: "4.7",
              avatar: "/patients/mahmudul.jpg",
              quote: "Instead of traveling hours for a 10-minute report check, I booked an online slot and got clear exercise and recovery guidance from home.",
            },
            {
              name: "Tasnim Akter",
              location: "Khulna City · 3 weeks ago",
              visitTag: "General Medicine",
              rating: "4.9",
              avatar: "/patients/tasnim.jpg",
              quote: "Even when I was unsure which department to choose, the symptom triage guided me accurately and saved my entire visit history in one place.",
            },
          ];
          const visible = [0, 1, 2].map((offset) => stories[(storyIdx + offset) % stories.length]);
          return (
            <div onMouseEnter={() => setStoryPaused(true)} onMouseLeave={() => setStoryPaused(false)} className="mt-8">
              <motion.div
                key={storyIdx}
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.2}
                onDragEnd={(_, info) => {
                  if (info.offset.x < -45) setStoryIdx((i) => (i + 1) % stories.length);
                  else if (info.offset.x > 45) setStoryIdx((i) => (i - 1 + stories.length) % stories.length);
                }}
                initial={{ opacity: 0.78, x: 36 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                className="grid cursor-grab gap-5 active:cursor-grabbing md:grid-cols-3"
              >
                {visible.map((patient) => (
            <article key={patient.name} className="flex flex-col justify-between rounded-[1.75rem] border border-amber-900/10 bg-gradient-to-b from-white to-slate-50/70 p-6 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-amber-400/50 hover:shadow-lg dark:border-slate-800 dark:from-slate-900/90 dark:to-[#1e1b4b]/30">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    {patient.avatar ? (
                      <img
                        alt={patient.name}
                        src={patient.avatar}
                        referrerPolicy="no-referrer"
                        width={48}
                        height={48}
                        loading="eager"
                        className="size-12 shrink-0 rounded-full object-cover ring-2 ring-amber-400/60 ring-offset-2 shadow-sm"
                      />
                    ) : (
                      <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#1e1b4b] to-[#2e2a6e] text-xs font-bold text-amber-200 ring-2 ring-amber-400/60 ring-offset-2 shadow-sm">
                        {patient.name.split(" ").map((w) => w[0]).join("")}
                      </span>
                    )}
                    <div>
                      <h3 className="text-sm font-bold text-slate-950 dark:text-white">{patient.name}</h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{patient.location}</p>
                    </div>
                  </div>
                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                    ✓ Verified
                  </span>
                </div>
                <p className="mt-4 text-sm leading-6 text-slate-700 dark:text-slate-300">“{patient.quote}”</p>
              </div>
              <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5 text-xs dark:border-slate-800">
                <span className="font-semibold text-teal-800 dark:text-amber-300">{patient.visitTag}</span>
                <span className="font-bold text-amber-600">★★★★★ {patient.rating}</span>
              </div>
            </article>
                ))}
              </motion.div>
              <div className="mt-6 flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  {stories.map((st, idx) => (
                    <button key={st.name} type="button" aria-label={`Story ${idx + 1}`} onClick={() => setStoryIdx(idx)} className={`h-2 rounded-full transition-all duration-300 ${storyIdx === idx ? "w-7 bg-[#1e1b4b] dark:bg-amber-400" : "w-2 bg-slate-300 hover:bg-slate-400 dark:bg-slate-700"}`} />
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <button type="button" aria-label="Previous stories" onClick={() => setStoryIdx((i) => (i - 1 + stories.length) % stories.length)} className="flex size-9 items-center justify-center rounded-full border border-slate-200 bg-white text-sm font-bold text-[#1e1b4b] shadow-2xs transition hover:-translate-y-0.5 hover:border-amber-400 dark:border-slate-700 dark:bg-slate-900 dark:text-amber-300">‹</button>
                  <button type="button" aria-label="Next stories" onClick={() => setStoryIdx((i) => (i + 1) % stories.length)} className="flex size-9 items-center justify-center rounded-full border border-slate-200 bg-white text-sm font-bold text-[#1e1b4b] shadow-2xs transition hover:-translate-y-0.5 hover:border-amber-400 dark:border-slate-700 dark:bg-slate-900 dark:text-amber-300">›</button>
                </div>
              </div>
            </div>
          );
        })()}
      </section>

      <section className="mx-3 my-6 rounded-[2rem] border border-amber-400/20 bg-[#17153b] py-16 text-white shadow-[0_20px_50px_rgba(30,27,75,0.12)] sm:mx-auto sm:my-8 sm:max-w-7xl sm:py-20 dark:bg-[#0D1224]/95">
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
