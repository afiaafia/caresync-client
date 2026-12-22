import Link from "next/link";
import {
  CalendarCheck2,
  ShieldCheck,
  Sparkles,
  Stethoscope,
} from "lucide-react";

const pillars = [
  {
    icon: Stethoscope,
    title: "Verified specialist onboarding",
    text: "CareSync is designed around reviewed practitioner profiles, clear credentials, and transparent specialist information.",
  },
  {
    icon: CalendarCheck2,
    title: "Transparent slot scheduling",
    text: "Patients discover available times and choose online or in-person consultation slots with clear fees.",
  },
  {
    icon: Sparkles,
    title: "AI health triage",
    text: "The AI assistant helps organize symptoms and suggest relevant specialties, with clear guidance to seek emergency care when appropriate.",
  },
  {
    icon: ShieldCheck,
    title: "Secure SSLCommerz payment",
    text: "Appointments move through a server-confirmed payment workflow, with transaction results and receipts kept together.",
  },
];

export default function AboutPage() {
  return (
    <main className="mx-auto max-w-7xl px-3 py-8 sm:px-6 sm:py-12">
      <section className="relative isolate overflow-hidden rounded-[2rem] border border-amber-900/10 bg-[#faf9f6] px-5 py-14 shadow-[0_20px_50px_rgba(30,27,75,.08)] sm:px-10 lg:px-16 dark:border-amber-400/20 dark:bg-[#0D1224]/95">
        <div aria-hidden="true" className="absolute inset-0 opacity-70 [background-image:radial-gradient(circle_at_12%_20%,rgba(30,58,138,.14),transparent_28%),radial-gradient(circle_at_88%_78%,rgba(180,83,9,.12),transparent_24%)]" />
        <div className="relative max-w-3xl">
          <p className="inline-flex rounded-full border border-amber-300/70 bg-white/70 px-4 py-2 text-[11px] font-bold uppercase tracking-[0.18em] text-amber-900 dark:border-amber-400/30 dark:bg-slate-950/50 dark:text-amber-300">
            Royal Concierge Health
          </p>
          <h1 className="mt-6 font-serif text-5xl leading-[1.02] tracking-tight text-slate-950 sm:text-6xl dark:text-white">
            Care coordination, <span className="bg-gradient-to-r from-[#1e3a8a] to-amber-600 bg-clip-text text-transparent">refined.</span>
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-7 text-slate-600 sm:text-lg dark:text-slate-300">
            CareSync brings specialist discovery, scheduling, guided triage, and appointment payment into one calm, connected experience.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link className="rounded-full bg-gradient-to-r from-[#1e1b4b] to-[#1e3a8a] px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-950/20 dark:from-amber-400 dark:to-amber-600 dark:text-slate-950" href="/doctors">
              Find Specialists
            </Link>
            <Link className="rounded-full border border-amber-400/60 bg-white/70 px-6 py-3 text-sm font-semibold text-amber-900 dark:border-amber-300/30 dark:bg-slate-950/50 dark:text-amber-300" href="/ai-assistant">
              Try AI Health Assistant
            </Link>
          </div>
        </div>
      </section>

      <section className="mt-6 grid gap-4 md:grid-cols-2">
        {pillars.map(({ icon: Icon, title, text }) => (
          <article className="rounded-[1.75rem] border border-slate-200/80 bg-white p-6 shadow-[0_16px_40px_rgba(30,27,75,.06)] dark:border-slate-800 dark:bg-[#0D1224]/90" key={title}>
            <span className="flex size-11 items-center justify-center rounded-2xl border border-amber-300/60 bg-amber-50 text-amber-800 dark:border-amber-400/20 dark:bg-amber-400/10 dark:text-amber-300">
              <Icon aria-hidden="true" className="size-5" />
            </span>
            <h2 className="mt-5 text-xl font-semibold text-slate-950 dark:text-white">{title}</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{text}</p>
          </article>
        ))}
      </section>

      <section className="mt-6 rounded-[2rem] border border-amber-300/50 bg-gradient-to-r from-[#1e1b4b] to-[#1e3a8a] px-6 py-8 text-white sm:px-10 dark:border-amber-400/30">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-amber-300">Our promise</p>
        <p className="mt-3 max-w-3xl text-lg leading-7 text-slate-100">
          A clearer path to care: discover with confidence, schedule transparently, and keep consultations and payments organized.
        </p>
      </section>
    </main>
  );
}
