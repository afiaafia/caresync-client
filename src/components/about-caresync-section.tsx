import Link from "next/link";

export function AboutCareSyncSection() {
  return (
    <section className="relative mx-3 my-6 overflow-hidden rounded-[2rem] border border-amber-900/12 bg-white/75 py-16 shadow-[0_24px_60px_rgba(30,27,75,0.07)] ring-1 ring-white/80 backdrop-blur-2xl sm:mx-auto sm:my-8 sm:max-w-7xl sm:py-20 dark:border-amber-400/20 dark:bg-[#0D1224]/80 dark:ring-white/5">
      <div aria-hidden="true" className="pointer-events-none absolute -left-20 -top-20 h-72 w-72 rounded-full bg-amber-300/20 blur-[90px]" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 right-1/3 h-72 w-72 rounded-full bg-indigo-400/15 blur-[95px]" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        <div className="lg:col-span-7" id="about">
          <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/40 bg-amber-50/80 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-amber-900 backdrop-blur-md dark:border-amber-400/30 dark:bg-amber-400/10 dark:text-amber-300">
            About CareSync Concierge
          </span>
          <h2 className="mt-4 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl dark:text-white">
            A more connected experience for specialist care.
          </h2>
          <p className="mt-4 max-w-xl text-sm leading-7 text-slate-600 dark:text-slate-300">
            CareSync brings BMDC-verified specialist profiles, live published consultation slots, AI-assisted symptom triage, and digital care records into one unified patient experience.
          </p>

          <div className="mt-7 grid gap-3.5 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-200/80 bg-white/75 p-4 shadow-2xs backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-amber-400/60 hover:bg-white hover:shadow-[0_12px_28px_rgba(30,27,75,0.08)] dark:border-slate-800 dark:bg-slate-900/70">
              <p className="text-xs font-bold text-[#1e1b4b] dark:text-amber-300">BMDC Verified</p>
              <p className="mt-1 text-[11px] leading-5 text-slate-500 dark:text-slate-400">Every clinician’s registration is reviewed before listing.</p>
            </div>
            <div className="rounded-2xl border border-slate-200/80 bg-white/75 p-4 shadow-2xs backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-teal-400/60 hover:bg-white hover:shadow-[0_12px_28px_rgba(13,148,136,0.1)] dark:border-slate-800 dark:bg-slate-900/70">
              <p className="text-xs font-bold text-teal-800 dark:text-teal-300">SSLCommerz Billing</p>
              <p className="mt-1 text-[11px] leading-5 text-slate-500 dark:text-slate-400">Instant verified settlement &amp; downloadable PDF receipts.</p>
            </div>
            <div className="rounded-2xl border border-slate-200/80 bg-white/75 p-4 shadow-2xs backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-indigo-400/60 hover:bg-white hover:shadow-[0_12px_28px_rgba(79,70,229,0.1)] dark:border-slate-800 dark:bg-slate-900/70">
              <p className="text-xs font-bold text-indigo-900 dark:text-indigo-300">AI Triage Guide</p>
              <p className="mt-1 text-[11px] leading-5 text-slate-500 dark:text-slate-400">Bilingual symptom routing to the right clinical department.</p>
            </div>
          </div>
        </div>

        <div className="group relative overflow-hidden rounded-[1.85rem] border border-amber-400/35 bg-gradient-to-br from-[#1e1b4b]/95 via-[#1e2952]/95 to-[#172554]/95 p-6 text-white shadow-[0_24px_55px_rgba(30,27,75,0.22)] backdrop-blur-2xl transition-all duration-300 hover:-translate-y-1 hover:border-amber-400/60 hover:shadow-[0_30px_65px_rgba(30,27,75,0.28)] sm:p-7 lg:col-span-5" id="contact">
          <div aria-hidden="true" className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-amber-400/15 blur-2xl transition-opacity duration-500 group-hover:opacity-100" />
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-amber-300">Concierge Care Desk</p>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300">
              <span className="size-1.5 animate-pulse rounded-full bg-emerald-400" /> 24/7 Support
            </span>
          </div>
          <h3 className="mt-3 text-xl font-semibold text-white">Need help coordinating your care?</h3>
          <p className="mt-2.5 text-sm leading-6 text-slate-200/85">
            Send the CareSync care team a direct support request, verify clinic locations, or get assistance with an active booking.
          </p>
          <div className="mt-4 rounded-xl border border-white/10 bg-white/[0.06] px-3.5 py-2.5 text-xs text-slate-200 backdrop-blur-md">
            <p><strong className="text-amber-300">Care Desk:</strong> support@caresync.health · Dhaka, Bangladesh</p>
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Link className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-amber-300 to-amber-400 px-4 py-2.5 text-xs font-bold text-slate-950 shadow-md transition hover:-translate-y-0.5 hover:shadow-lg" href="/contact">
              Contact CareSync
            </Link>
            <Link className="inline-flex items-center justify-center rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-white/20" href="/doctors">
              Explore Specialists →
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
