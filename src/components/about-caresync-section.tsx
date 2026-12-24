import Link from "next/link";
import { ArrowRight, CreditCard, Headphones, ShieldCheck, Sparkles } from "lucide-react";

export function AboutCareSyncSection() {
  return (
    <section className="relative mx-3 my-6 overflow-hidden rounded-[2.25rem] border border-white/80 bg-gradient-to-b from-white/80 via-white/60 to-amber-50/35 px-4 py-16 shadow-[0_24px_70px_rgba(30,27,75,0.06)] backdrop-blur-2xl sm:mx-auto sm:my-8 sm:max-w-7xl sm:px-8 sm:py-20 dark:border-amber-400/20 dark:from-[#0D1224]/90 dark:to-[#131a33]/90">
      <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-0 h-64 w-[36rem] -translate-x-1/2 rounded-full bg-amber-300/15 blur-[100px]" />

      <div className="relative mx-auto max-w-3xl text-center" id="about">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-white/80 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-[#1e1b4b] shadow-2xs backdrop-blur-md dark:bg-amber-400/10 dark:text-amber-300">
          <Sparkles className="h-3 w-3 text-amber-500" /> About CareSync
        </span>
        <h2 className="mt-4 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl dark:text-white">
          A more connected experience for specialist care.
        </h2>
        <p className="mx-auto mt-3.5 max-w-2xl text-sm leading-7 text-slate-600 dark:text-slate-300">
          CareSync unites BMDC-verified specialist profiles, live consultation availability, AI symptom triage, and encrypted digital records in one calm workspace.
        </p>
      </div>

      <div className="relative mx-auto mt-10 grid max-w-6xl gap-5 md:grid-cols-3">
        {[
          {
            title: "BMDC Verified Clinicians",
            desc: "Every specialist’s medical license and hospital credentials are manually verified before publishing.",
            Icon: ShieldCheck,
            accent: "group-hover:border-amber-400/60 group-hover:shadow-[0_18px_40px_rgba(245,158,11,0.12)]",
            iconCls: "bg-amber-50 text-amber-700 ring-amber-200/80 dark:bg-amber-400/10 dark:text-amber-300",
          },
          {
            title: "Encrypted SSLCommerz Billing",
            desc: "Seamless local payment gateway with instant settlement tracking and downloadable PDF receipts.",
            Icon: CreditCard,
            accent: "group-hover:border-teal-400/60 group-hover:shadow-[0_18px_40px_rgba(13,148,136,0.12)]",
            iconCls: "bg-teal-50 text-teal-700 ring-teal-200/80 dark:bg-teal-400/10 dark:text-teal-300",
          },
          {
            title: "Bilingual AI Care Routing",
            desc: "Describe symptoms in English or Bengali to get matched with the exact clinical department.",
            Icon: Sparkles,
            accent: "group-hover:border-indigo-400/60 group-hover:shadow-[0_18px_40px_rgba(79,70,229,0.12)]",
            iconCls: "bg-indigo-50 text-indigo-800 ring-indigo-200/80 dark:bg-indigo-400/10 dark:text-indigo-300",
          },
        ].map(({ title, desc, Icon, accent, iconCls }) => (
          <div key={title} className={`group rounded-[1.75rem] border border-white/90 bg-white/75 p-6 shadow-xs backdrop-blur-xl transition-all duration-300 hover:-translate-y-1.5 hover:bg-white dark:border-slate-800 dark:bg-slate-900/70 ${accent}`}>
            <span className={`inline-flex size-11 items-center justify-center rounded-2xl ring-1 transition-transform duration-300 group-hover:scale-110 ${iconCls}`}>
              <Icon className="h-5 w-5" />
            </span>
            <h3 className="mt-4 text-base font-bold text-slate-950 dark:text-white">{title}</h3>
            <p className="mt-2 text-xs leading-6 text-slate-600 dark:text-slate-300">{desc}</p>
          </div>
        ))}
      </div>

      <div id="contact" className="relative mx-auto mt-8 flex max-w-6xl flex-wrap items-center justify-between gap-4 rounded-[1.5rem] border border-amber-400/30 bg-white/80 px-6 py-5 shadow-sm backdrop-blur-xl transition-all duration-300 hover:border-amber-400/60 dark:border-amber-400/20 dark:bg-slate-900/80">
        <div className="flex items-center gap-3.5">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-[#1e1b4b] text-amber-300 shadow-sm">
            <Headphones className="h-5 w-5" />
          </span>
          <div>
            <div className="flex items-center gap-2">
              <p className="text-sm font-bold text-slate-950 dark:text-white">Need help coordinating your care?</p>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                <span className="size-1.5 animate-pulse rounded-full bg-emerald-500" /> 24/7 Desk
              </span>
            </div>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">Reach our support desk at <span className="font-medium text-slate-700 dark:text-slate-200">support@caresync.health</span> · Dhaka, Bangladesh</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link href="/contact" className="inline-flex items-center justify-center rounded-xl bg-[#1e1b4b] px-4 py-2.5 text-xs font-semibold text-amber-200 shadow-sm transition hover:-translate-y-0.5 hover:bg-[#1e3a8a]">
            Contact CareSync
          </Link>
          <Link href="/doctors" className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-800 transition hover:-translate-y-0.5 hover:border-amber-400 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200">
            Explore Specialists <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
