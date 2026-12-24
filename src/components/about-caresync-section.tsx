import Link from "next/link";
import { ArrowRight, CreditCard, Headphones, ShieldCheck, Sparkles } from "lucide-react";

export function AboutCareSyncSection() {
  return (
    <section
      id="about"
      className="relative mx-3 my-5 overflow-hidden rounded-[1.85rem] border border-amber-400/35 bg-gradient-to-r from-[#17153b] via-[#1e1b4b] to-[#162447] px-5 py-6 text-white shadow-[0_20px_50px_rgba(30,27,75,0.2)] sm:mx-auto sm:my-6 sm:max-w-7xl sm:px-8 sm:py-7"
    >
      <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-amber-400/20 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-20 left-1/3 h-52 w-52 rounded-full bg-teal-400/15 blur-3xl" />

      <div className="relative flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
        <div className="max-w-2xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/40 bg-amber-400/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-widest text-amber-300 backdrop-blur-md">
              <Sparkles className="h-2.5 w-2.5" /> About CareSync
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-300 backdrop-blur-md">
              <span className="size-1.5 animate-pulse rounded-full bg-emerald-400" /> 24/7 Care Desk
            </span>
          </div>

          <h2 className="mt-2 text-xl font-bold tracking-tight text-white sm:text-2xl">
            Connected specialist care, <span className="text-amber-300">built for clarity.</span>
          </h2>
          <p className="mt-1 text-xs leading-5 text-slate-200/85">
            BMDC-verified clinicians, encrypted SSLCommerz billing, and bilingual AI symptom triage in one calm workspace.
          </p>

          <div className="mt-3.5 flex flex-wrap items-center gap-2 text-[11px] font-semibold text-slate-100">
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.08] px-3 py-1 backdrop-blur-md transition hover:-translate-y-0.5 hover:border-amber-400/50">
              <ShieldCheck className="h-3.5 w-3.5 text-amber-300" /> BMDC Verified
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.08] px-3 py-1 backdrop-blur-md transition hover:-translate-y-0.5 hover:border-teal-400/50">
              <CreditCard className="h-3.5 w-3.5 text-teal-300" /> SSLCommerz Ready
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.08] px-3 py-1 backdrop-blur-md transition hover:-translate-y-0.5 hover:border-indigo-400/50">
              <Headphones className="h-3.5 w-3.5 text-indigo-300" /> support@caresync.health
            </span>
          </div>
        </div>

        <div id="contact" className="flex shrink-0 flex-wrap items-center gap-3">
          <Link
            href="/contact"
            className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-amber-300 to-amber-400 px-4 py-2.5 text-xs font-bold text-slate-950 shadow-[0_8px_24px_rgba(251,191,36,0.3)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_12px_30px_rgba(251,191,36,0.45)]"
          >
            Contact CareSync
          </Link>
          <Link
            href="/doctors"
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:border-amber-300/60 hover:bg-white/20"
          >
            Explore Specialists <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
