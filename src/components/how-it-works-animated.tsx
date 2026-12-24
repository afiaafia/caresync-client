"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, CalendarCheck2, CheckCircle2, CreditCard, FileText, Search, ShieldCheck, Sparkles, Stethoscope } from "lucide-react";

const STEPS = [
  {
    number: "01",
    title: "Find Specialist",
    description: "Search BMDC-verified doctors by specialty, department, or clinic location.",
    Icon: Search,
    badge: "Step 01 · Verified Directory",
    previewTitle: "Dr. Farhan Kabir · Cardiology",
    previewSub: "Senior Consultant · 14 yrs exp · ★ 4.9",
    previewMeta: "BMDC Reg: A-48291 · Fee: ৳1,400",
    ctaLabel: "Browse Specialists",
    ctaHref: "/doctors",
  },
  {
    number: "02",
    title: "Pick Live Slot",
    description: "Choose a real-time consultation window published directly by the specialist.",
    Icon: CalendarCheck2,
    badge: "Step 02 · Real-Time Availability",
    previewTitle: "Today · 04:30 PM – 05:00 PM",
    previewSub: "Online Video or In-Person Clinic Visit",
    previewMeta: "Instant slot lock · Zero waiting queue",
    ctaLabel: "View Open Slots",
    ctaHref: "/doctors",
  },
  {
    number: "03",
    title: "Instant Payment",
    description: "Complete encrypted payment via SSLCommerz with immediate confirmation.",
    Icon: CreditCard,
    badge: "Step 03 · Encrypted Checkout",
    previewTitle: "SSLCommerz Verified Receipt",
    previewSub: "Transaction ID: CS-TXN-90482 · Paid",
    previewMeta: "Auto-generated PDF invoice & SMS alert",
    ctaLabel: "Try AI Symptom Triage",
    ctaHref: "/ai-assistant",
  },
  {
    number: "04",
    title: "Get Consultation",
    description: "Attend your visit and access prescriptions, notes, and receipts in one portal.",
    Icon: Stethoscope,
    badge: "Step 04 · Connected Care Record",
    previewTitle: "Digital Care Plan & Follow-Up",
    previewSub: "Prescription, diagnosis notes & 1-click rebook",
    previewMeta: "Saved securely in your Patient Dashboard",
    ctaLabel: "Open Patient Portal",
    ctaHref: "/dashboard/patient",
  },
];

export function HowItWorksAnimated() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const id = window.setInterval(() => setActive((c) => (c + 1) % STEPS.length), 3600);
    return () => window.clearInterval(id);
  }, [paused]);

  const current = STEPS[active];
  const CurrentIcon = current.Icon;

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
        {/* Left: 4 Interactive Step Pills */}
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
                {isSelected && (
                  <motion.div layoutId="stepActiveBar" className="mt-3.5 h-1 w-12 rounded-full bg-gradient-to-r from-[#1e1b4b] to-amber-500" />
                )}
              </button>
            );
          })}
        </div>

        {/* Right: Live Glassmorphic Stage & Actionable CTA */}
        <div className="flex flex-col justify-between rounded-[1.85rem] border border-amber-400/35 bg-gradient-to-br from-[#17153b] via-[#1e1b4b] to-[#162447] p-6 text-white shadow-[0_24px_55px_rgba(30,27,75,0.2)] sm:p-7 lg:col-span-5">
          <AnimatePresence mode="wait">
            <motion.div
              key={current.number}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.32 }}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/35 bg-amber-400/15 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-amber-300">
                  <Sparkles className="h-3 w-3" /> {current.badge}
                </span>
                <span className="flex size-9 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-amber-300">
                  <CurrentIcon className="h-4 w-4" />
                </span>
              </div>

              <div className="mt-5 rounded-2xl border border-white/15 bg-white/[0.08] p-4 backdrop-blur-xl">
                <div className="flex items-center gap-2 text-xs font-semibold text-emerald-300">
                  <CheckCircle2 className="h-4 w-4" /> Live CareSync Workflow Preview
                </div>
                <h3 className="mt-2.5 text-lg font-bold text-white">{current.previewTitle}</h3>
                <p className="mt-1 text-xs text-slate-200/85">{current.previewSub}</p>
                <div className="mt-3 flex items-center gap-2 border-t border-white/10 pt-2.5 text-[11px] text-amber-200/90">
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                  <span>{current.previewMeta}</span>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 pt-2">
            <div className="flex items-center gap-1.5">
              {STEPS.map((s, i) => (
                <button
                  key={s.number}
                  type="button"
                  aria-label={`Preview step ${i + 1}`}
                  onClick={() => setActive(i)}
                  className={`h-1.5 rounded-full transition-all duration-300 ${i === active ? "w-6 bg-amber-400" : "w-1.5 bg-white/30 hover:bg-white/50"}`}
                />
              ))}
            </div>
            <Link
              href={current.ctaHref}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-300 to-amber-400 px-4 py-2.5 text-xs font-bold text-slate-950 shadow-md transition hover:-translate-y-0.5 hover:shadow-lg"
            >
              {current.ctaLabel} <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
