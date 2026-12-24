"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, CalendarCheck2, CreditCard, Search, Stethoscope } from "lucide-react";

const STEPS = [
  {
    number: "01",
    title: "Find Specialist",
    description: "Search BMDC-verified doctors by specialty, department, or clinic location.",
    Icon: Search,
    label: "Live Directory Radar",
    ctaLabel: "Find a Specialist",
    ctaHref: "/doctors",
  },
  {
    number: "02",
    title: "Pick Live Slot",
    description: "Choose a real-time consultation window published directly by the specialist.",
    Icon: CalendarCheck2,
    label: "Real-Time Slot Sync",
    ctaLabel: "View Open Slots",
    ctaHref: "/doctors",
  },
  {
    number: "03",
    title: "Instant Payment",
    description: "Complete encrypted payment via SSLCommerz with immediate confirmation.",
    Icon: CreditCard,
    label: "Encrypted Payment Pulse",
    ctaLabel: "Try AI Symptom Triage",
    ctaHref: "/ai-assistant",
  },
  {
    number: "04",
    title: "Get Consultation",
    description: "Attend your visit and access prescriptions, notes, and receipts in one portal.",
    Icon: Stethoscope,
    label: "Live Telehealth Signal",
    ctaLabel: "Open Patient Portal",
    ctaHref: "/dashboard/patient",
  },
];

export function HowItWorksAnimated() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const id = window.setInterval(() => setActive((c) => (c + 1) % STEPS.length), 3500);
    return () => window.clearInterval(id);
  }, [paused]);

  const current = STEPS[active];

  return (
    <section
      id="how-it-works"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="mx-3 my-6 rounded-[2rem] border border-amber-900/10 bg-white/95 px-4 py-12 shadow-[0_20px_50px_rgba(30,27,75,0.06)] sm:mx-auto sm:my-8 sm:max-w-7xl sm:px-6 lg:px-8 lg:py-14 dark:border-amber-400/15 dark:bg-[#0D1224]/90"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-teal-800 dark:text-amber-300">Simple by design</p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950 dark:text-white">How CareSync works</h2>
          <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600 dark:text-slate-300">From finding a specialist to keeping your visit organized, each step is clear.</p>
        </div>
        <Link href="/doctors" className="inline-flex items-center gap-1.5 rounded-xl bg-[#1e1b4b] px-4 py-2.5 text-xs font-semibold text-amber-200 shadow-sm transition hover:-translate-y-0.5 hover:bg-[#1e3a8a]">
          Start Booking Now <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="mt-8 grid items-stretch gap-6 lg:grid-cols-12">
        <div className="grid gap-3 sm:grid-cols-2 lg:col-span-7">
          {STEPS.map((step, idx) => {
            const isSelected = idx === active;
            const Icon = step.Icon;
            return (
              <button
                key={step.number}
                type="button"
                onClick={() => setActive(idx)}
                className={`group relative flex flex-col justify-between rounded-2xl border p-5 text-left transition-all duration-300 ${
                  isSelected
                    ? "-translate-y-0.5 border-amber-400/70 bg-gradient-to-br from-white via-white to-amber-50/60 shadow-[0_16px_36px_rgba(30,27,75,0.1)] dark:border-amber-400/50 dark:from-slate-900 dark:to-[#1e1b4b]/60"
                    : "border-slate-200/80 bg-white/75 hover:-translate-y-0.5 hover:border-teal-300 dark:border-slate-800 dark:bg-slate-900/60"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className={`flex size-9 items-center justify-center rounded-xl text-xs font-bold transition-colors ${isSelected ? "bg-[#1e1b4b] text-amber-300" : "bg-teal-50 text-teal-800 dark:bg-slate-800 dark:text-teal-300"}`}>
                      {step.number}
                    </span>
                    <Icon className={`h-4 w-4 transition-transform duration-300 ${isSelected ? "scale-110 text-amber-600" : "text-slate-400 group-hover:text-teal-700"}`} />
                  </div>
                  <h3 className="mt-3.5 text-base font-bold text-slate-950 dark:text-white">{step.title}</h3>
                  <p className="mt-1.5 text-xs leading-5 text-slate-600 dark:text-slate-300">{step.description}</p>
                </div>
                {isSelected && <motion.div layoutId="stepActiveBar" className="mt-3.5 h-1 w-12 rounded-full bg-gradient-to-r from-[#1e1b4b] to-amber-500" />}
              </button>
            );
          })}
        </div>

        <div className="relative flex flex-col justify-between overflow-hidden rounded-[1.85rem] border border-amber-400/35 bg-gradient-to-br from-[#17153b] via-[#1e1b4b] to-[#162447] p-6 text-white shadow-[0_24px_55px_rgba(30,27,75,0.2)] sm:p-7 lg:col-span-5">
          <div className="flex items-center justify-between">
            <span className="rounded-full border border-amber-400/35 bg-amber-400/15 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-amber-300">
              {current.label}
            </span>
            <span className="font-mono text-xs font-bold text-amber-200/80">STEP {current.number}/04</span>
          </div>

          <div className="my-4 flex h-36 items-center justify-center">
            <AnimatePresence mode="wait">
              {active === 0 && (
                <motion.svg key="anim-0" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} width="180" height="130" viewBox="0 0 180 130" fill="none">
                  <motion.circle cx="90" cy="65" r="22" stroke="#FBBF24" strokeWidth="1.5" strokeDasharray="4 4" animate={{ rotate: 360 }} transition={{ duration: 8, repeat: Infinity, ease: "linear" }} style={{ transformOrigin: "90px 65px" }} />
                  <motion.circle cx="90" cy="65" r="42" stroke="#38BDF8" strokeWidth="1.2" opacity="0.45" animate={{ scale: [0.92, 1.08, 0.92] }} transition={{ duration: 2.4, repeat: Infinity }} style={{ transformOrigin: "90px 65px" }} />
                  <motion.circle cx="90" cy="65" r="58" stroke="#FBBF24" strokeWidth="1" opacity="0.25" animate={{ scale: [1.05, 0.94, 1.05] }} transition={{ duration: 2.8, repeat: Infinity }} style={{ transformOrigin: "90px 65px" }} />
                  <circle cx="90" cy="65" r="10" fill="#FBBF24" />
                  <motion.circle cx="126" cy="44" r="5" fill="#34D399" animate={{ scale: [1, 1.4, 1], opacity: [0.6, 1, 0.6] }} transition={{ duration: 1.5, repeat: Infinity }} />
                  <motion.circle cx="56" cy="84" r="5" fill="#38BDF8" animate={{ scale: [1, 1.4, 1], opacity: [0.6, 1, 0.6] }} transition={{ duration: 1.8, delay: 0.4, repeat: Infinity }} />
                </motion.svg>
              )}
              {active === 1 && (
                <motion.svg key="anim-1" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} width="180" height="130" viewBox="0 0 180 130" fill="none">
                  <rect x="35" y="22" width="110" height="86" rx="14" stroke="#FBBF24" strokeWidth="1.8" fill="rgba(255,255,255,0.05)" />
                  <line x1="35" y1="44" x2="145" y2="44" stroke="#FBBF24" strokeWidth="1.5" />
                  {[0, 1, 2].map((r) => [0, 1, 2, 3].map((c) => {
                    const hit = r === 1 && c === 2;
                    return (
                      <motion.rect key={`${r}-${c}`} x={48 + c * 23} y={54 + r * 16} width="16" height="10" rx="3" fill={hit ? "#34D399" : "rgba(255,255,255,0.16)"} animate={hit ? { scale: [1, 1.25, 1] } : {}} transition={{ duration: 1.2, repeat: Infinity }} />
                    );
                  }))}
                </motion.svg>
              )}
              {active === 2 && (
                <motion.svg key="anim-2" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} width="180" height="130" viewBox="0 0 180 130" fill="none">
                  <motion.circle cx="90" cy="65" r="42" stroke="#34D399" strokeWidth="2.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.9 }} />
                  <motion.path d="M72 66L84 78L110 52" stroke="#FBBF24" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.6, delay: 0.35 }} />
                </motion.svg>
              )}
              {active === 3 && (
                <motion.svg key="anim-3" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} width="200" height="130" viewBox="0 0 200 130" fill="none">
                  <motion.path d="M15 68H55L68 38L84 96L100 48L114 78L126 68H185" stroke="#FBBF24" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: [0, 1, 1] }} transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }} />
                  <motion.circle cx="100" cy="65" r="48" stroke="#38BDF8" strokeWidth="1" opacity="0.3" animate={{ scale: [0.95, 1.05, 0.95] }} transition={{ duration: 1.6, repeat: Infinity }} style={{ transformOrigin: "100px 65px" }} />
                </motion.svg>
              )}
            </AnimatePresence>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <div className="flex items-center gap-1.5">
              {STEPS.map((s, i) => (
                <button key={s.number} type="button" aria-label={`Step ${i + 1}`} onClick={() => setActive(i)} className={`h-1.5 rounded-full transition-all duration-300 ${i === active ? "w-6 bg-amber-400" : "w-1.5 bg-white/30"}`} />
              ))}
            </div>
            <Link href={current.ctaHref} className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-300 to-amber-400 px-4 py-2.5 text-xs font-bold text-slate-950 shadow-md transition hover:-translate-y-0.5 hover:shadow-lg">
              {current.ctaLabel} <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
